import type { OxlintConfig } from "oxlint";
import { modernSyntaxRules } from "../modern-syntax-rules.ts";

export const modernSyntax: OxlintConfig = {
  plugins: ["unicorn"],
  rules: modernSyntaxRules,
};

export default modernSyntax;
