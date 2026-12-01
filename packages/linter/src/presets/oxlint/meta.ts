import type { OxlintConfig } from "oxlint";
import { categoryRules } from "../category-rules.ts";

export const meta: OxlintConfig = {
  jsPlugins: ["@tstr/linter"],
  rules: categoryRules("meta"),
};

export default meta;
