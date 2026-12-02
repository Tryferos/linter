import type { Linter } from "eslint";
import sonarjs from "eslint-plugin-sonarjs";
import { modularCodeRules } from "../modular-code-rules.ts";

export const modularCode: Linter.Config[] = [
  {
    name: "tstr/modular-code",
    plugins: { sonarjs },
    rules: modularCodeRules,
  },
];

export default modularCode;
