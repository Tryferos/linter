import type { OxlintConfig } from "oxlint";
import { categoryRules } from "../category-rules.ts";

export const structure: OxlintConfig = {
  jsPlugins: ["@tstr/linter"],
  rules: categoryRules("structure"),
};

export default structure;
