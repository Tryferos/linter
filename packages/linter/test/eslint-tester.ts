import { RuleTester } from "@typescript-eslint/rule-tester";
import type { RuleModule } from "@typescript-eslint/utils/ts-eslint";
import { afterAll, describe, it } from "vitest";
import type { JsonValue, RuleCases } from "./rule-cases.ts";

/** Directives in the cases name these rules, which ESLint has to know. */
const namedRule = { meta: { schema: [] }, create: () => ({}) };
const namedPlugin = { rules: { "no-enum": namedRule, "no-unjustified-disable": namedRule } };

export function runEslintCases<MessageIds extends string, Options extends JsonValue[]>(
  name: string,
  rule: RuleModule<MessageIds, Options>,
  cases: RuleCases<MessageIds, Options>,
): void {
  RuleTester.afterAll = afterAll;
  RuleTester.describe = describe;
  RuleTester.it = it;
  describe("eslint", () => {
    new RuleTester({
      linterOptions: { reportUnusedDisableDirectives: false },
      plugins: { tstr: namedPlugin },
    }).run(name, rule, cases);
  });
}
