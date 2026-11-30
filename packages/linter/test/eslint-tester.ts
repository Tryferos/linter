import { RuleTester } from "@typescript-eslint/rule-tester";
import type { RuleModule } from "@typescript-eslint/utils/ts-eslint";
import { afterAll, describe, it } from "vitest";
import type { JsonValue, RuleCases } from "./rule-cases.ts";

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester();

export function runEslintCases<MessageIds extends string, Options extends JsonValue[]>(
  name: string,
  rule: RuleModule<MessageIds, Options>,
  cases: RuleCases<MessageIds, Options>,
): void {
  describe("eslint", () => {
    tester.run(name, rule, cases);
  });
}
