import type { Linter } from "eslint";
import unicorn from "eslint-plugin-unicorn";
import { modernSyntaxRules } from "../../categories/modern-syntax.ts";

export function modernSyntax(): Linter.Config[] {
  return [
    {
      name: "tstr/modern-syntax",
      plugins: { unicorn },
      rules: modernSyntaxRules,
    },
  ];
}

export default modernSyntax;
