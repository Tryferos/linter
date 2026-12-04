import type { OxlintConfig } from "oxlint";
import { reactCompilerRules } from "../rules/react-compiler.ts";

export function reactCompiler(): OxlintConfig {
  return {
    rules: reactCompilerRules,
  };
}

export default reactCompiler;
