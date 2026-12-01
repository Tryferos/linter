import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { rootConfigWithoutRules } from "./root-config-without-rules.ts";

const cases: RuleCasesFor<typeof rootConfigWithoutRules> = {
  valid: [
    {
      filename: "oxlint.config.ts",
      code: `
        import { defineConfig } from "oxlint";
        import { reactPerformance } from "./lint/react-performance.ts";
        import { correctness } from "./lint/correctness.ts";
        export default defineConfig({ extends: [reactPerformance, correctness] });
      `,
    },
    {
      filename: "eslint.config.ts",
      code: `export default [{ files: ["**/*.ts"], rules: { ...correctness.rules } }];`,
    },
    {
      filename: "lint/react-performance.ts",
      code: `export const reactPerformance = { rules: { "react/no-array-index-key": "error" } };`,
    },
    {
      filename: "oxlint.config.ts",
      code: `export default { rules: {} };`,
    },
    {
      filename: "lint.config.ts",
      code: `export default { rules: { eqeqeq: "error" } };`,
    },
  ],
  invalid: [
    {
      filename: "oxlint.config.ts",
      code: `
        import { defineConfig } from "oxlint";
        export default defineConfig({ rules: { "no-console": "error" } });
      `,
      errors: [{ messageId: "inlineRules" }],
    },
    {
      filename: "eslint.config.mjs",
      code: `export default [{ files: ["**/*.ts"], rules: { ...base.rules, eqeqeq: "error" } }];`,
      errors: [{ messageId: "inlineRules" }],
    },
    {
      filename: "eslint.config.ts",
      code: `export default [{ "rules": { eqeqeq: "error" } }, { overrides: [{ rules: { "no-console": "off" } }] }];`,
      errors: [{ messageId: "inlineRules" }, { messageId: "inlineRules" }],
    },
    {
      filename: "lint.config.ts",
      code: `export default { rules: { eqeqeq: "error" } };`,
      options: [{ configFiles: ["lint.config.ts"] }],
      errors: [{ messageId: "inlineRules" }],
    },
  ],
};

runRuleCases("root-config-without-rules", rootConfigWithoutRules, cases);
