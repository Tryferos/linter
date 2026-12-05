import type { RuleModule } from "@typescript-eslint/utils/ts-eslint";
import { checkCaseCoverage } from "./case-coverage.ts";
import { runEslintCases } from "./eslint-tester.ts";
import { isCollectingResults, runOxlintCases } from "./oxlint-tester.ts";
import type { JsonValue, RuleCases } from "./rule-cases.ts";

export function runRuleCases<MessageIds extends string, Options extends JsonValue[]>(
  name: string,
  rule: RuleModule<MessageIds, Options>,
  cases: RuleCases<MessageIds, Options>,
): void {
  runOxlintCases(name, rule, cases);
  if (isCollectingResults()) return;
  runEslintCases(name, rule, cases);
  checkCaseCoverage(name, rule, cases);
}
