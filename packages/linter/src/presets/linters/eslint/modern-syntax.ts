import type { Linter } from "eslint";
import unicorn from "eslint-plugin-unicorn";
import { modernSyntaxRules } from "../../modern-syntax.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export function modernSyntax(): Linter.Config[] {
  return [
    {
      name: "tstr/modern-syntax",
      plugins: { tstr: tstrPlugin, unicorn },
      rules: modernSyntaxRules,
    },
  ];
}

export default modernSyntax;
