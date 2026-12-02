import type { Linter } from "eslint";
import unicorn from "eslint-plugin-unicorn";
import { modernSyntaxRules } from "../modern-syntax-rules.ts";

export const modernSyntax: Linter.Config[] = [
  {
    name: "tstr/modern-syntax",
    plugins: { unicorn },
    rules: modernSyntaxRules,
  },
];

export default modernSyntax;
