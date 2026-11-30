import { RuleTester } from "oxlint/plugins-dev";
import { describe, it } from "vitest";
import type { JsonValue, RuleCases } from "./rule-cases.ts";

type OxlintRule = Parameters<RuleTester["run"]>[1];

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

/**
 * Rules are authored against typescript-eslint's types. oxlint's JS plugin API is ESLint-compatible at
 * runtime but its TS types are declared independently, so we narrow with a runtime check instead of a cast.
 */
function isOxlintRule(rule: unknown): rule is OxlintRule {
  return typeof rule === "object" && rule !== null && "create" in rule && typeof rule.create === "function";
}

export function runOxlintCases<MessageIds extends string, Options extends JsonValue[]>(
  name: string,
  rule: unknown,
  cases: RuleCases<MessageIds, Options>,
): void {
  if (!isOxlintRule(rule)) throw new TypeError(`${name} is not a valid rule module`);
  describe("oxlint", () => {
    tester.run(name, rule, cases);
  });
}
