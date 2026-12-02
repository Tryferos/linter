import type { OxlintConfig } from "oxlint";
import { modularCodeRules } from "../modular-code-rules.ts";

export const modularCode: OxlintConfig = {
  jsPlugins: ["eslint-plugin-sonarjs"],
  rules: modularCodeRules,
};

export default modularCode;
