import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { RuleTester } from "oxlint/plugins-dev";
import { describe, it } from "vitest";
import type { CaseResult } from "./oxlint-node-runner.ts";
import { isOxlintRule, oxlintTesterConfig } from "./oxlint-rule-tester.ts";
import type { JsonValue, RuleCases } from "./rule-cases.ts";

const RUNNER = join(import.meta.dirname, "oxlint-node-runner.ts");

function runInProcess<MessageIds extends string, Options extends JsonValue[]>(
  name: string,
  rule: unknown,
  cases: RuleCases<MessageIds, Options>,
): void {
  if (!isOxlintRule(rule)) throw new TypeError(`${name} is not a valid rule module`);
  RuleTester.describe = describe;
  RuleTester.it = it;
  RuleTester.itOnly = it.only;
  new RuleTester(oxlintTesterConfig).run(name, rule, cases);
}

function runInNode(name: string): void {
  const child = spawnSync("node", [RUNNER, name], { encoding: "utf8" });
  if (child.status !== 0) throw new Error(`oxlint runner failed for ${name}:\n${child.stderr}`);
  const results: CaseResult[] = JSON.parse(child.stdout);
  for (const { title, error } of results) {
    it(title, () => {
      if (error !== null) throw new Error(error);
    });
  }
}

/** oxlint's RuleTester refuses the Bun runtime, so under `bun test` the cases run in a Node child process. */
export function runOxlintCases<MessageIds extends string, Options extends JsonValue[]>(
  name: string,
  rule: unknown,
  cases: RuleCases<MessageIds, Options>,
): void {
  describe("oxlint", () => {
    if (process.versions.bun === undefined) runInProcess(name, rule, cases);
    else runInNode(name);
  });
}
