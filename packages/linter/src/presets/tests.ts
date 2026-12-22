import type { NoHollowTestsOptions } from "../rules/no-hollow-tests/no-hollow-tests.ts";
import { type PresetRules, withOptions } from "../utils/preset-rules.ts";

export interface TestsOptions {
  "no-hollow-tests"?: NoHollowTestsOptions;
}

export const TEST_FILES = ["**/*.{test,spec}.*", "**/{__tests__,test,tests,e2e}/**"];

/**
 * WHAT: Requires every test to run and to assert something, and turns off the rules on names, sizes and access points
 * in test files.
 *
 * WHY: A test without an assertion passes whatever the code does. In a test, `expect(total).toBe(42)` is clearer than a
 * named constant, `describe` blocks nest and grow by design, and matchers like `expect.any(String)` are typed `any`. A cast lets a test pass half an object, or a value the types forbid, and `.catch(() => undefined)` lets it wait for a promise it expects to fail.
 */
export function testsRules(options: TestsOptions = {}): PresetRules {
  return { "tstr/no-hollow-tests": withOptions(options["no-hollow-tests"]) };
}

const RELAXED_RULES = [
  "max-lines",
  "max-lines-per-function",
  "max-nested-callbacks",
  "tstr/named-conditions",
  "tstr/no-literal-comparison",
  "tstr/no-literal-duration",
  "tstr/no-literal-http-status",
  "tstr/no-literal-offset",
  "tstr/no-process-env",
  "tstr/no-raw-fetch",
  "tstr/no-silent-catch",
  "tstr/no-type-casts",
  "tstr/no-unvalidated-json",
];

function turnOff(rules: string[]): PresetRules {
  return Object.fromEntries(rules.map((rule) => [rule, "off"]));
}

export const relaxedInTests = {
  oxlint: turnOff([...RELAXED_RULES, "no-empty-function", "no-magic-numbers", "typescript/no-unsafe-assignment", "typescript/no-unsafe-type-assertion"]),
  eslint: turnOff([
    ...RELAXED_RULES,
    "@typescript-eslint/no-empty-function",
    "@typescript-eslint/no-magic-numbers",
    "@typescript-eslint/no-unsafe-assignment",
    "@typescript-eslint/no-unsafe-type-assertion",
  ]),
};
