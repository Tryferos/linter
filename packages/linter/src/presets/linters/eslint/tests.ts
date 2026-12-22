import type { Linter } from "eslint";
import { relaxedInTests, TEST_FILES, type TestsOptions, testsRules } from "../../tests.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { TestsOptions };

/** Put it after the presets it relaxes in test files. */
export function tests(options?: TestsOptions): Linter.Config[] {
  return [
    {
      name: "tstr/tests",
      plugins: { tstr: tstrPlugin },
      rules: testsRules(options),
    },
    {
      name: "tstr/tests-relaxed",
      files: TEST_FILES,
      rules: relaxedInTests.eslint,
    },
  ];
}

export default tests;
