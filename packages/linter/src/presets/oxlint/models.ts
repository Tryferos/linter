import type { OxlintConfig } from "oxlint";
import { categoryRules } from "../category-rules.ts";

export const models: OxlintConfig = {
  jsPlugins: ["@tstr/linter"],
  rules: categoryRules("models"),
};

export default models;
