import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isBugRule, STYLE_PRESETS } from "../packages/linter/src/presets/bug-rules.ts";
import { PRESET_ORDER } from "../packages/linter/src/presets/tstr.ts";
import { rules } from "../packages/linter/src/rules/index.ts";

const PACKAGE_DIR = join(import.meta.dirname, "../packages/linter");
const RULES_DIR = join(PACKAGE_DIR, "src/rules");
const REQUIRED_SUFFIXES = [".ts", ".test.ts", ".md"];

type Rule = (typeof rules)[keyof typeof rules];

function read(file: string): string {
  return readFileSync(join(PACKAGE_DIR, file), "utf8");
}

function toCamelCase(name: string): string {
  return name.replaceAll(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
}

/** The part of the README under the heading that names the preset, like ``### `strictTypes` and `types` ``. */
function readmeSection(readme: string, preset: string): string {
  return readme.split(/^(?=##+ )/m).find((section) => /^###.*/.exec(section)?.[0].includes(`\`${toCamelCase(preset)}\``)) ?? "";
}

function presetRows(configuration: string, preset: string): string {
  return configuration.split("\n").filter((line) => line.startsWith(`| \`${preset}\` |`)).join("\n");
}

/** The list of rules that run without `style`. */
function bugRuleList(configuration: string): string {
  return configuration.split(/^(?=##+ )/m).find((section) => section.startsWith("### Style\n")) ?? "";
}

function isOnWithoutStyle(name: string, category: string): boolean {
  const preset = PRESET_ORDER.find((candidate) => candidate === toCamelCase(category));
  return preset !== undefined && !STYLE_PRESETS.has(preset) && isBugRule(`tstr/${name}`, preset);
}

function optionNames({ meta: { schema } }: Rule): string[] {
  const [first] = Array.isArray(schema) ? schema : [schema];
  return Object.keys(first?.properties ?? {});
}

function findMissingFiles(name: string): string[] {
  return REQUIRED_SUFFIXES.map((suffix) => `${name}${suffix}`)
    .filter((file) => !existsSync(join(RULES_DIR, name, file)))
    .map((file) => `missing ${file}`);
}

function findDocProblems(name: string, rule: Rule, readme: string, configuration: string): string[] {
  const docs = read(`src/rules/${name}/${name}.md`);
  const preset = rule.meta.docs?.category ?? "";
  return [
    readmeSection(readme, preset).includes(`/${name}.md)`) ? [] : `the README doesn't list it under \`${toCamelCase(preset)}\``,
    presetRows(configuration, preset).includes(`\`${name}\``) ? [] : `docs/configuration.md doesn't list it in the \`${preset}\` row`,
    bugRuleList(configuration).includes(`\`${name}\``) === isOnWithoutStyle(name, preset) ? [] : "docs/configuration.md is wrong about whether it runs without `style`",
    docs.includes("| Fixable |") === (rule.meta.fixable !== undefined) ? [] : `${name}.md is wrong about whether it is fixable`,
    ...optionNames(rule)
      .filter((option) => !docs.includes(option))
      .map((option) => `${name}.md doesn't mention the \`${option}\` option`),
  ].flat();
}

const readme = read("README.md");
const configuration = read("docs/configuration.md");
const registered = new Map<string, Rule>(Object.entries(rules));
const names = readdirSync(RULES_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const problems = names.flatMap((name) => {
  const rule = registered.get(name);
  const missingFiles = findMissingFiles(name);
  if (rule === undefined) return [...missingFiles, "not registered in rules/index.ts"].map((problem) => `${name}: ${problem}`);
  const docProblems = missingFiles.length > 0 ? [] : findDocProblems(name, rule, readme, configuration);
  return [...missingFiles, ...docProblems].map((problem) => `${name}: ${problem}`);
});

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`✔ ${names.length} rule(s) complete`);
