import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { ESLint, type Linter } from "eslint";
import type { OxlintConfig } from "oxlint";
import tseslint from "typescript-eslint";
import { tstrPlugin } from "../src/presets/linters/eslint/tstr-plugin.ts";
import { tstr } from "../src/presets/linters/oxlint/tstr.ts";
import { type OxlintReport, parseOxlintReport } from "../test/oxlint-report.ts";

interface Corpus {
  repository: string;
  commit: string;
  /** The project extends the presets in its own `oxlint.config.ts`. The others get what `tstr()` detects. */
  hasOwnConfig?: boolean;
  /** Folders to lint, each with its own config, for monorepos. The whole repository by default. */
  projects?: string[];
}

interface Project {
  dir: string;
  files: string[];
  scoped: ScopedRules[];
  ignorePatterns: string[];
}

interface ScopedRules {
  files: string[] | undefined;
  rules: Linter.RulesRecord;
}

interface Results {
  files: number;
  rules: number;
  oxlint: string[];
  eslint: string[];
}

const PACKAGE_DIR = join(import.meta.dirname, "..");
const CHECKOUTS_DIR = join(PACKAGE_DIR, ".corpus");
const PLUGIN_SOURCE = join(PACKAGE_DIR, "src/index.ts");
const OXLINT_BIN = join(dirname(createRequire(import.meta.url).resolve("oxlint/package.json")), "bin/oxlint");
const OXLINT_CONFIG = ".oxlintrc.corpus.json";
const LINTED_FILE = /\.[cm]?[jt]sx?$/;
const LINTED_GLOB = "**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}";
const RULE_PREFIX = "tstr/";
const OXLINT_RULE = /^tstr\((.+)\)$/;
const ESLINT_SEVERITIES = new Set(["off", "warn", "error", "0", "1", "2"]);
const MAX_OUTPUT_BYTES = 268_435_456;

function print(text: string): void {
  process.stdout.write(`${text}\n`);
}

function run(command: string, args: string[], cwd: string): string {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", maxBuffer: MAX_OUTPUT_BYTES });
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed:\n${result.stderr}`);
  return result.stdout;
}

/** The Node this script was started with. In a checkout, a version manager would pick the one in its `.nvmrc`. */
const NODE = run("node", ["-p", "process.execPath"], PACKAGE_DIR).trim();

function isCorpus(value: unknown): value is Corpus {
  return typeof value === "object" && value !== null && "repository" in value && "commit" in value;
}

function readCorpus(name: string): Corpus {
  const corpus: unknown = JSON.parse(readFileSync(join(import.meta.dirname, `${name}.json`), "utf8"));
  if (!isCorpus(corpus)) throw new TypeError(`${name}.json needs a repository and a commit.`);
  return corpus;
}

/** Only a project with its own config is installed, since the rules need nothing but the source. */
function checkout(name: string, { repository, commit, hasOwnConfig = false }: Corpus): string {
  const dir = join(CHECKOUTS_DIR, name);
  if (!existsSync(join(dir, ".git"))) {
    mkdirSync(dir, { recursive: true });
    run("git", ["init", "-q"], dir);
    run("git", ["remote", "add", "origin", repository], dir);
  }
  const head = spawnSync("git", ["rev-parse", "HEAD"], { cwd: dir, encoding: "utf8" }).stdout.trim();
  if (head !== commit) {
    run("git", ["fetch", "-q", "--depth", "1", "origin", commit], dir);
    run("git", ["checkout", "-q", "--force", "FETCH_HEAD"], dir);
    if (hasOwnConfig) run("bun", ["install", "--frozen-lockfile"], dir);
  }
  if (hasOwnConfig) {
    const installed = join(dir, "node_modules/@tstr/linter");
    rmSync(installed, { recursive: true, force: true });
    symlinkSync(PACKAGE_DIR, installed, "dir");
  }
  return dir;
}

function isEslintRuleEntry(entry: unknown): entry is Linter.RuleEntry {
  return ESLINT_SEVERITIES.has(String(Array.isArray(entry) ? entry[0] : entry));
}

function pickTstrRules(rules: OxlintConfig["rules"] = {}): Linter.RulesRecord {
  return Object.fromEntries(
    Object.entries(rules).filter(
      (pair): pair is [string, Linter.RuleEntry] => pair[0].startsWith(RULE_PREFIX) && isEslintRuleEntry(pair[1]),
    ),
  );
}

function collectTstrRules(config: OxlintConfig, files?: string[]): ScopedRules[] {
  const extended = (config.extends ?? []).flatMap((base) => (typeof base === "string" ? [] : collectTstrRules(base, files)));
  const own = pickTstrRules(config.rules);
  const overridden = (config.overrides ?? []).flatMap((override) => collectTstrRules(override, override.files));
  return [...extended, ...(Object.keys(own).length === 0 ? [] : [{ files, rules: own }]), ...overridden];
}

function collectIgnorePatterns(config: OxlintConfig): string[] {
  const extended = (config.extends ?? []).flatMap((base) => (typeof base === "string" ? [] : collectIgnorePatterns(base)));
  return [...extended, ...(config.ignorePatterns ?? [])];
}

function isOxlintModule(value: unknown): value is { default: OxlintConfig } {
  return typeof value === "object" && value !== null && "default" in value;
}

async function readOwnConfig(dir: string): Promise<OxlintConfig> {
  const module: unknown = await import(join(dir, "oxlint.config.ts"));
  if (!isOxlintModule(module)) throw new TypeError(`${dir}/oxlint.config.ts has no default export.`);
  return module.default;
}

async function readProject(dir: string, hasOwnConfig: boolean): Promise<Project> {
  process.chdir(dir);
  const config = hasOwnConfig ? await readOwnConfig(dir) : tstr({ cwd: dir, style: true });
  const tracked = run("git", ["ls-files"], dir).split("\n");
  return {
    dir,
    files: tracked.filter((file) => LINTED_FILE.test(file)),
    scoped: collectTstrRules(config),
    ignorePatterns: collectIgnorePatterns(config),
  };
}

function lintWithOxlint({ dir, files: linted, scoped, ignorePatterns }: Project): OxlintReport {
  const shared = scoped.filter(({ files }) => files === undefined).flatMap(({ rules }) => Object.entries(rules));
  const config = {
    jsPlugins: [PLUGIN_SOURCE],
    plugins: [],
    categories: { correctness: "off" },
    ignorePatterns,
    rules: Object.fromEntries(shared),
    overrides: scoped.filter(({ files }) => files !== undefined),
  };
  writeFileSync(join(dir, OXLINT_CONFIG), JSON.stringify(config));
  const args = [OXLINT_BIN, "-c", OXLINT_CONFIG, "--format", "json", ...linted];
  return parseOxlintReport(spawnSync(NODE, args, { cwd: dir, encoding: "utf8", maxBuffer: MAX_OUTPUT_BYTES }));
}

function formatOxlintReport({ diagnostics }: OxlintReport): string[] {
  return diagnostics.flatMap(({ code = "", filename, message, labels: [label] }) => {
    const rule = OXLINT_RULE.exec(code)?.[1];
    if (rule === undefined || label === undefined) return [];
    return [`${filename}:${label.span.line}:${label.span.column} ${RULE_PREFIX}${rule} ${message}`];
  });
}

async function lintWithEslint({ dir, files: linted, scoped, ignorePatterns }: Project): Promise<string[]> {
  const config: Linter.Config[] = [
    { ignores: ignorePatterns },
    {
      files: [LINTED_GLOB],
      languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
      linterOptions: { reportUnusedDisableDirectives: "off" },
      plugins: { tstr: tstrPlugin },
    },
    ...scoped.map(({ files, rules }) => ({ files: files ?? [LINTED_GLOB], rules })),
  ];
  const eslint = new ESLint({ cwd: dir, overrideConfigFile: true, overrideConfig: config, warnIgnored: false });
  const results = await eslint.lintFiles(linted);
  return results.flatMap(({ filePath, messages }) =>
    messages.flatMap(({ ruleId, line, column, message }) =>
      ruleId?.startsWith(RULE_PREFIX) === true ? [`${relative(dir, filePath)}:${Math.max(line, 1)}:${column} ${ruleId} ${message}`] : [],
    ),
  );
}

async function lintProject(project: Project, prefix: string): Promise<Results> {
  const report = lintWithOxlint(project);
  if (report.number_of_rules === 0) throw new Error(`${project.dir}: oxlint ran no tstr rules.`);
  const inRepository = (line: string) => `${prefix}${line}`;
  return {
    files: project.files.length,
    rules: report.number_of_rules,
    oxlint: formatOxlintReport(report).map(inRepository),
    eslint: (await lintWithEslint(project)).map(inRepository),
  };
}

function difference(left: string[], right: string[]): string[] {
  const rightLines = new Set(right);
  return left.filter((line) => !rightLines.has(line));
}

function readSnapshot(file: string): string[] {
  return existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : [];
}

async function lintCorpus(name: string): Promise<Results[]> {
  const corpus = readCorpus(name);
  const dir = checkout(name, corpus);
  const results: Results[] = [];
  for (const folder of corpus.projects ?? [""]) {
    const project = await readProject(join(dir, folder), corpus.hasOwnConfig === true);
    results.push(await lintProject(project, folder === "" ? "" : `${folder}/`));
  }
  return results;
}

async function checkCorpus(name: string, isUpdate: boolean): Promise<boolean> {
  const results = await lintCorpus(name);
  const oxlint = results.flatMap((result) => result.oxlint).toSorted();
  const eslint = results.flatMap((result) => result.eslint).toSorted();
  const snapshotFile = join(import.meta.dirname, `${name}.txt`);
  if (isUpdate) writeFileSync(snapshotFile, oxlint.map((line) => `${line}\n`).join(""));
  const snapshot = readSnapshot(snapshotFile);

  const sections = [
    { title: "Only oxlint reports", lines: difference(oxlint, eslint) },
    { title: "Only ESLint reports", lines: difference(eslint, oxlint) },
    { title: "New reports", lines: difference(oxlint, snapshot) },
    { title: "Reports that went away", lines: difference(snapshot, oxlint) },
  ].filter(({ lines }) => lines.length > 0);
  for (const { title, lines } of sections) print(`\n${name}: ${title}:\n${lines.map((line) => `  ${line}`).join("\n")}`);
  const files = results.reduce((sum, result) => sum + result.files, 0);
  const rules = Math.max(...results.map((result) => result.rules));
  print(`${name}: ${files} files, ${rules} rules, ${oxlint.length} reports.`);
  return sections.length === 0;
}

const [, , ...args] = process.argv;
const isUpdate = args.includes("--update");
const selected = args.filter((arg) => !arg.startsWith("--"));
const names = readdirSync(import.meta.dirname)
  .filter((file) => file.endsWith(".json"))
  .map((file) => file.slice(0, -".json".length))
  .filter((name) => selected.length === 0 || selected.includes(name));
let hasPassed = true;
for (const name of names) hasPassed = (await checkCorpus(name, isUpdate)) && hasPassed;
if (!hasPassed) {
  print("\nFix the rule, or run `bun run corpus --update` when the new reports are right.");
  process.exitCode = 1;
}
