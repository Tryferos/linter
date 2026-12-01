import type { OxlintConfig } from "oxlint";
import { tstrRules } from "../tstr-rules.ts";

export const tstr: OxlintConfig = {
  jsPlugins: ["@tstr/linter"],
  rules: tstrRules,
};

export default tstr;
