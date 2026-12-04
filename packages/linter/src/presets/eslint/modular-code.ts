import type { Linter } from "eslint";
import sonarjs from "eslint-plugin-sonarjs";
import { type ModularCodeOptions, modularCodeRules } from "../rules/modular-code.ts";

export type { ModularCodeOptions };

export function modularCode(options?: ModularCodeOptions): Linter.Config[] {
  return [
    {
      name: "tstr/modular-code",
      plugins: { sonarjs },
      rules: modularCodeRules(options),
    },
  ];
}

export default modularCode;
