import type { OxlintConfig } from "oxlint";
import { relaxedInTests } from "../src/presets/tests.ts";

/** React and Next.js are installed to test the presets, not to build a UI. */
export const notAnApp: OxlintConfig = {
  rules: { "nextjs/no-assign-module-variable": "off" },
};

/**
 * Rules visit a few of the 170 kinds of syntax nodes, so comparisons with `node.type` stay inline and a `switch` over
 * them ends in `default`. Types of other packages are derived, so they can't drift.
 */
export const syntaxTrees: OxlintConfig = {
  rules: {
    "tstr/named-conditions": "off",
    "tstr/no-literal-comparison": "off",
    "tstr/no-utility-types": "off",
    "typescript/restrict-template-expressions": ["error", { allowNumber: true }],
    "typescript/switch-exhaustiveness-check": ["error", { considerDefaultExhaustiveForUnions: true }],
  },
};

/** Files the tests share are not named `.test`, but read like one. */
export const testHelpers: OxlintConfig = {
  overrides: [{ files: ["test/**"], rules: relaxedInTests.oxlint }],
};
