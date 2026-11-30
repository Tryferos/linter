import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const RULES_DIR = join(import.meta.dirname, "../packages/linter/src/rules");
const REQUIRED_SUFFIXES = [".ts", ".md", ".cases.ts", ".oxlint.test.ts", ".eslint.test.ts"];

const registry = readFileSync(join(RULES_DIR, "index.ts"), "utf8");
const ruleNames = readdirSync(RULES_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const problems = ruleNames.flatMap((name) => {
  const missingFiles = REQUIRED_SUFFIXES.map((suffix) => `${name}${suffix}`)
    .filter((file) => !existsSync(join(RULES_DIR, name, file)))
    .map((file) => `${name}: missing ${file}`);
  const unregistered = registry.includes(`"${name}"`) ? [] : [`${name}: not registered in rules/index.ts`];
  return [...missingFiles, ...unregistered];
});

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`✔ ${ruleNames.length} rule(s) complete`);
