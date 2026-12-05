import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { ESLint, type Linter } from "eslint";
import type { OxlintConfig } from "oxlint";
import tseslint from "typescript-eslint";
import { tstrPlugin } from "../src/presets/linters/eslint/tstr-plugin.ts";

interface Corpus {
  repository: string;
  commit: string;
}

interface ScopedRules {
  files: string[] | undefined;
  rules: Linter.RulesRecord;
}

interface OxlintReport {
  number_of_rules: number;
  diagnostics: { message: string; code: string; filename: string; labels: { span: { line: number; column: number } }[] }[];
}

const PACKAGE_DIR = join(import.meta.dirname, "..");
const CHECKOUTS_DIR = join(PACKAGE_DIR, ".corpus");
const PLUGIN_SOURCE = join(PACKAGE_DIR, "src/index.ts");
const OXLINT_BIN = join(dirname(createRequire(import.meta.url).resolve("oxlint/package.json")), "bin/oxlint");
const OXLINT_CONFIG = ".oxlintrc.corpus.json";
const LINTED_FILE = /\.[cm]?[jt]sx?$/;
const LINTED_GLOB = "**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}";
const TSTR_RULE = /^tstr\//;
const OXLINT_RULE = /^tstr\((.+)\)$/;
const ESLINT_SEVERITIES = new Set<unknown>(["off", "warn", "error", 0, 1, 2]);

function run(command: string, args: string[], cwd: string): string {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed:\n${result.stderr}`);
  return result.stdout;
}

function checkout(name: string, { repository, commit }: Corpus): string {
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
    run("bun", ["install", "--frozen-lockfile"], dir);
  }
  const installed = join(dir, "node_modules/@tstr/linter");
  rmSync(installed, { recursive: true, force: true });
  symlinkSync(PACKAGE_DIR, installed, "dir");
  return dir;
}

function isEslintRuleEntry(entry: unknown): entry is Linter.RuleEntry {
  return ESLINT_SEVERITIES.has(Array.isArray(entry) ? entry[0] : entry);
}

function pickTstrRules(rules: OxlintConfig["rules"] = {}): Linter.RulesRecord {
  return Object.fromEntries(
    Object.entries(rules).filter(
      (pair): pair is [string, Linter.RuleEntry] => TSTR_RULE.test(pair[0]) && isEslintRuleEntry(pair[1]),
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

function format(file: string, line: number, column: number, rule: string, message: string): string {
  return `${file}:${line}:${column} ${rule} ${message}`;
}

function lintWithOxlint(dir: string, files: string[], scoped: ScopedRules[], ignorePatterns: string[]): OxlintReport {
  const config = {
    jsPlugins: [PLUGIN_SOURCE],
    categories: { correctness: "off" },
    ignorePatterns,
    rules: Object.assign({}, ...scoped.filter(({ files }) => files === undefined).map(({ rules }) => rules)),
    overrides: scoped.filter(({ files }) => files !== undefined),
  };
  writeFileSync(join(dir, OXLINT_CONFIG), JSON.stringify(config));
  const result = spawnSync("node", [OXLINT_BIN, "-c", OXLINT_CONFIG, "--format", "json", ...files], {
    cwd: dir,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return JSON.parse(result.stdout);
}

function formatOxlintReport({ diagnostics }: OxlintReport): string[] {
  return diagnostics.flatMap(({ code, filename, message, labels: [label] }) => {
    const rule = OXLINT_RULE.exec(code)?.[1];
    if (rule === undefined || label === undefined) return [];
    return [format(filename, label.span.line, label.span.column, `tstr/${rule}`, message)];
  });
}

async function lintWithEslint(dir: string, files: string[], scoped: ScopedRules[], ignorePatterns: string[]) {
  const config: Linter.Config[] = [
    { ignores: ignorePatterns },
    {
      files: [LINTED_GLOB],
      languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
      plugins: { tstr: tstrPlugin },
    },
    ...scoped.map(({ files, rules }) => ({ files: files ?? [LINTED_GLOB], rules })),
  ];
  const eslint = new ESLint({ cwd: dir, overrideConfigFile: true, overrideConfig: config, warnIgnored: false });
  const results = await eslint.lintFiles(files);
  return results.flatMap(({ filePath, messages }) =>
    messages.flatMap(({ ruleId, line, column, message }) =>
      ruleId === null ? [] : [format(relative(dir, filePath), line, column, ruleId, message)],
    ),
  );
}

function difference(left: string[], right: string[]): string[] {
  const rightLines = new Set(right);
  return left.filter((line) => !rightLines.has(line));
}

async function checkCorpus(name: string, update: boolean): Promise<boolean> {
  const corpus: Corpus = JSON.parse(readFileSync(join(import.meta.dirname, `${name}.json`), "utf8"));
  const dir = checkout(name, corpus);
  process.chdir(dir);
  const { default: config }: { default: OxlintConfig } = await import(join(dir, "oxlint.config.ts"));
  const scoped = collectTstrRules(config);
  const ignorePatterns = collectIgnorePatterns(config);
  const files = run("git", ["ls-files"], dir)
    .split("\n")
    .filter((file) => LINTED_FILE.test(file));
  const oxlintReport = lintWithOxlint(dir, files, scoped, ignorePatterns);
  if (oxlintReport.number_of_rules === 0) throw new Error(`${name}: oxlint ran no tstr rules.`);
  const oxlint = formatOxlintReport(oxlintReport).toSorted();
  const eslint = (await lintWithEslint(dir, files, scoped, ignorePatterns)).toSorted();

  const onlyOxlint = difference(oxlint, eslint);
  const onlyEslint = difference(eslint, oxlint);
  const snapshotFile = join(import.meta.dirname, `${name}.txt`);
  const snapshot = existsSync(snapshotFile) ? readFileSync(snapshotFile, "utf8").split("\n").filter(Boolean) : [];
  if (update) writeFileSync(snapshotFile, oxlint.map((line) => `${line}\n`).join(""));
  const added = update ? [] : difference(oxlint, snapshot);
  const removed = update ? [] : difference(snapshot, oxlint);

  const sections = [
    ["Only oxlint reports", onlyOxlint],
    ["Only ESLint reports", onlyEslint],
    ["New reports", added],
    ["Reports that went away", removed],
  ] as const;
  const problems = sections.filter(([, lines]) => lines.length > 0);
  for (const [title, lines] of problems) console.error(`\n${name}: ${title}:\n${lines.map((line) => `  ${line}`).join("\n")}`);
  console.log(`${name}: ${files.length} files, ${oxlintReport.number_of_rules} rules, ${oxlint.length} reports.`);
  return problems.length === 0;
}

const update = process.argv.includes("--update");
const names = readdirSync(import.meta.dirname)
  .filter((file) => file.endsWith(".json"))
  .map((file) => file.slice(0, -".json".length));
let passed = true;
for (const name of names) passed = (await checkCorpus(name, update)) && passed;
if (!passed) {
  console.error("\nFix the rule, or run `bun run corpus --update` when the new reports are right.");
  process.exit(1);
}
