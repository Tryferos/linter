import type { OxlintConfig } from "oxlint";
import { categoryRules } from "../category-rules.ts";

export const maintaining: OxlintConfig = {
  jsPlugins: ["@tstr/linter"],
  rules: categoryRules("maintaining"),
};

export default maintaining;
