import type { Linter } from "eslint";
import { reactCompilerRules } from "../react-compiler-rules.ts";

export const reactCompiler: Linter.Config[] = [
  {
    name: "tstr/react-compiler",
    rules: reactCompilerRules,
  },
];

export default reactCompiler;
