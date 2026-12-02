import type { OxlintConfig } from "oxlint";
import { reactCompilerRules } from "../react-compiler-rules.ts";

export const reactCompiler: OxlintConfig = {
  rules: reactCompilerRules,
};

export default reactCompiler;
