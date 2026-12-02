import type { OxlintConfig } from "oxlint";
import { categoryRules } from "../category-rules.ts";

export const naming: OxlintConfig = {
  jsPlugins: ["@tstr/linter"],
  rules: categoryRules("naming"),
};

export default naming;
