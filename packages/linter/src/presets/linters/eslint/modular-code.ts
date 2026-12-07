import type { Linter } from "eslint";
import { type ModularCodeOptions, modularCodeRules } from "../../modular-code.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { ModularCodeOptions };

export function modularCode(options?: ModularCodeOptions): Linter.Config[] {
  return [
    {
      name: "tstr/modular-code",
      plugins: { tstr: tstrPlugin },
      rules: modularCodeRules(options),
    },
  ];
}

export default modularCode;
