import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { rootConfigWithoutRules } from "./root-config-without-rules.ts";

const bannedKeyError = (key: string) => ({ messageId: "bannedKey", data: { key } }) as const;

const inlineRules = `export default { rules: { "no-console": "error" } };`;
const configFileNames = [
  "oxlint.config.mts",
  "oxlint.config.js",
  "oxlint.config.mjs",
  "eslint.config.mts",
  "eslint.config.js",
  "eslint.config.mjs",
];

const cases: RuleCasesFor<typeof rootConfigWithoutRules> = {
  valid: [
    { filename: "oxlint.config.ts", code: "export default defineConfig({ rules: correctness.rules });" },
    { filename: "oxlint.config.ts", code: "export default [, base];" },
    { filename: "oxlint.config.ts", code: "export default base;" },
    { filename: "oxlint.config.ts", code: "export default merge({ overrides: [] });", options: [{ bannedKeys: ["overrides"] }] },
    { filename: "oxlint.config.ts", code: "export default tools.defineConfig({ overrides: [] });", options: [{ bannedKeys: ["overrides"] }] },
    {
      filename: "oxlint.config.ts",
      code: `export default { rules: { "no-console": "error" } };`,
      options: [{ configFiles: ["lint.config.ts"] }],
    },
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
    {
      filename: "oxlint.config.ts",
      code: `export default defineConfig({ jsPlugins: ["@tstr/linter"], overrides: [tests] });`,
    },
    {
      filename: "oxlint.config.ts",
      code: `export default defineConfig({ extends: [base], settings: { overrides: [], nested: [{ jsPlugins: [] }] } });`,
      options: [{ bannedKeys: ["overrides", "jsPlugins"] }],
    },
    {
      filename: "oxlint.config.ts",
      code: `const shared = { overrides: [] }; export default defineConfig({ extends: [base] });`,
      options: [{ bannedKeys: ["overrides"] }],
    },
    {
      filename: "lint/tests.ts",
      code: `export default defineConfig({ overrides: [tests] });`,
      options: [{ bannedKeys: ["overrides"] }],
    },
  ],
  invalid: [
    ...configFileNames.map((filename) => ({ filename, code: inlineRules, errors: [{ messageId: "inlineRules" as const }] })),
    {
      filename: "oxlint.config.ts",
      code: "export default defineConfig({ ...base, overrides: [] });",
      options: [{ bannedKeys: ["overrides"] }],
      errors: [bannedKeyError("overrides")],
    },
    {
      filename: "oxlint.config.ts",
      code: inlineRules,
      options: [{ bannedKeys: ["rules"] }],
      errors: [{ messageId: "inlineRules" }],
    },
    {
      filename: "oxlint.config.ts",
      code: `
        import { defineConfig } from "oxlint";
        export default defineConfig({ rules: { "no-console": "error" } });
      `,
      errors: [{ messageId: "inlineRules", ...at(3, 39, 3, 71) }],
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
    {
      filename: "oxlint.config.ts",
      code: `export default defineConfig({ extends: [base], jsPlugins, "overrides": [...tests.overrides] });`,
      options: [{ bannedKeys: ["overrides", "jsPlugins"] }],
      errors: [{ ...bannedKeyError("jsPlugins"), ...at(1, 48, 1, 57) }, bannedKeyError("overrides")],
    },
    {
      filename: "oxlint.config.ts",
      code: `export default { overrides: tests } satisfies OxlintConfig;`,
      options: [{ bannedKeys: ["overrides"] }],
      errors: [bannedKeyError("overrides")],
    },
    {
      filename: "oxlint.config.ts",
      code: `export default defineConfig({ overrides: tests } as OxlintConfig);`,
      options: [{ bannedKeys: ["overrides"] }],
      errors: [bannedKeyError("overrides")],
    },
    {
      filename: "eslint.config.ts",
      code: `export default [base, { plugins: { tstr } }, { plugins }];`,
      options: [{ bannedKeys: ["plugins"] }],
      errors: [bannedKeyError("plugins"), bannedKeyError("plugins")],
    },
    {
      filename: "eslint.config.ts",
      code: `export default defineConfig([{ plugins: { tstr } }]);`,
      options: [{ bannedKeys: ["plugins"] }],
      errors: [bannedKeyError("plugins")],
    },
    {
      filename: "eslint.config.ts",
      code: `export default defineConfig(base, { files }, { plugins: { tstr } });`,
      options: [{ bannedKeys: ["plugins"] }],
      errors: [bannedKeyError("plugins")],
    },
    {
      filename: "lint.config.ts",
      code: `export default { overrides: [tests] };`,
      options: [{ configFiles: ["lint.config.ts"], bannedKeys: ["overrides"] }],
      errors: [bannedKeyError("overrides")],
    },
    {
      filename: "oxlint.config.ts",
      code: `export default { rules: { eqeqeq: "error" } };`,
      options: [{ bannedKeys: ["rules"] }],
      errors: [{ messageId: "inlineRules" }],
    },
    {
      filename: "oxlint.config.ts",
      code: `export default { rules: { ...correctness.rules } };`,
      options: [{ bannedKeys: ["rules"] }],
      errors: [bannedKeyError("rules")],
    },
  ],
};

runRuleCases("root-config-without-rules", rootConfigWithoutRules, cases);
