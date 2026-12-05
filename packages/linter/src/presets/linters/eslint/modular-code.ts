import type { Linter } from "eslint";
import sonarjs from "eslint-plugin-sonarjs";
import { type ModularCodeOptions, modularCodeRules } from "../../modular-code.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { ModularCodeOptions };

export function modularCode(options?: ModularCodeOptions): Linter.Config[] {
  return [
    {
      name: "tstr/modular-code",
      plugins: { sonarjs, tstr: tstrPlugin },
      rules: modularCodeRules(options),
    },
  ];
}

export default modularCode;
