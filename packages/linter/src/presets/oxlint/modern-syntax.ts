import type { OxlintConfig } from "oxlint";
import { modernSyntaxRules } from "../rules/modern-syntax.ts";

export function modernSyntax(): OxlintConfig {
  return {
    plugins: ["unicorn"],
    rules: modernSyntaxRules,
  };
}

export default modernSyntax;
