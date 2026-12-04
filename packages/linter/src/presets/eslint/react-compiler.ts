import type { Linter } from "eslint";
import { reactCompilerRules } from "../rules/react-compiler.ts";

export function reactCompiler(): Linter.Config[] {
  return [
    {
      name: "tstr/react-compiler",
      rules: reactCompilerRules,
    },
  ];
}

export default reactCompiler;
