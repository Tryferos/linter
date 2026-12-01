import type { OxlintConfig } from "oxlint";
import { categoryRules } from "../category-rules.ts";

export const types: OxlintConfig = {
  jsPlugins: ["@tstr/linter"],
  rules: categoryRules("types"),
};

export default types;
