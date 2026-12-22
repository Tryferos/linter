import type { OxlintConfig } from "oxlint";
import { relaxedInTests, TEST_FILES, type TestsOptions, testsRules } from "../../tests.ts";

export type { TestsOptions };

/** Extend it after the presets it relaxes in test files. */
export function tests(options?: TestsOptions): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter"],
    rules: testsRules(options),
    overrides: [{ files: TEST_FILES, rules: relaxedInTests.oxlint }],
  };
}

export default tests;
