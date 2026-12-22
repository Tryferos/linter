import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { RuleTester } from "oxlint/plugins-dev";
import { describe, it } from "vitest";
import type { JsonValue, RuleCases } from "./rule-cases.ts";

type OxlintRule = Parameters<RuleTester["run"]>[1];

export interface CaseResult {
  title: string;
  error: string | null;
}

const RUNNER = join(import.meta.dirname, "oxlint-node-runner.ts");
const RULES_DIR = join(import.meta.dirname, "../src/rules");
const testerConfig: RuleTester.Config = { eslintCompat: true, languageOptions: { parserOptions: { lang: "ts" } } };

let collectedResults: CaseResult[] | null = null;

export function startCollectingResults(): CaseResult[] {
  collectedResults = [];
  return collectedResults;
}

export function isCollectingResults(): boolean {
  return collectedResults !== null;
}

/**
 * Rules are authored against typescript-eslint's types. oxlint's JS plugin API is ESLint-compatible at
 * runtime but its TS types are declared independently, so we narrow with a runtime check instead of a cast.
 */
function isOxlintRule(rule: unknown): rule is OxlintRule {
  return typeof rule === "object" && rule !== null && "create" in rule && typeof rule.create === "function";
}

function isCaseResults(value: unknown): value is CaseResult[] {
  return Array.isArray(value) && value.every((result) => typeof result === "object" && result !== null && "title" in result);
}

function collect(name: string, rule: OxlintRule, cases: RuleCases<string, JsonValue[]>): CaseResult[] {
  const results: CaseResult[] = [];
  const titles: string[] = [];
  RuleTester.describe = (title, run) => {
    titles.push(title);
    run();
    titles.pop();
  };
  RuleTester.it = (title, run) => {
    const fullTitle = [...titles, title].join(" > ");
    try {
      run();
      results.push({ title: fullTitle, error: null });
    } catch (error) {
      results.push({ title: fullTitle, error: error instanceof Error ? error.message : String(error) });
    }
  };
  new RuleTester(testerConfig).run(name, rule, cases);
  return results;
}

function runInProcess(name: string, rule: OxlintRule, cases: RuleCases<string, JsonValue[]>): void {
  RuleTester.describe = describe;
  RuleTester.it = it;
  new RuleTester(testerConfig).run(name, rule, cases);
}

/** oxlint's RuleTester refuses the Bun runtime, so under `bun test` the rule's test file is re-run in Node. */
function runInNode(name: string): void {
  const testFile = join(RULES_DIR, name, `${name}.test.ts`);
  const child = spawnSync("node", [RUNNER, testFile], { encoding: "utf8" });
  if (child.status !== 0) throw new Error(`oxlint runner failed for ${name}:\n${child.stderr}`);
  const results: unknown = JSON.parse(child.stdout);
  if (!isCaseResults(results)) throw new TypeError(`Not the results of ${name}:\n${child.stdout}`);
  for (const { title, error } of results) {
    it(title, () => {
      if (error !== null) throw new Error(error);
    });
  }
}

export function runOxlintCases<MessageIds extends string, Options extends JsonValue[]>(
  name: string,
  rule: unknown,
  cases: RuleCases<MessageIds, Options>,
): void {
  if (!isOxlintRule(rule)) throw new TypeError(`${name} is not a valid rule module`);
  if (collectedResults !== null) {
    collectedResults.push(...collect(name, rule, cases));
    return;
  }
  describe("oxlint", () => {
    if (process.versions.bun === undefined) runInProcess(name, rule, cases);
    else runInNode(name);
  });
}
