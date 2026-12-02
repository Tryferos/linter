import type { OxlintConfig } from "oxlint";
import { categoryRules } from "../category-rules.ts";

export const components: OxlintConfig = {
  jsPlugins: ["@tstr/linter"],
  rules: categoryRules("components"),
};

export default components;
