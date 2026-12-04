import type { OxlintConfig } from "oxlint";
import { reactCompilerRules } from "../../categories/react-compiler.ts";

export function reactCompiler(): OxlintConfig {
  return {
    rules: reactCompilerRules,
  };
}

export default reactCompiler;
