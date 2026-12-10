import type { Linter } from "eslint";
import { type NamingOptions, namingRules } from "../../naming.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { NamingOptions };

export function naming(options?: NamingOptions): Linter.Config[] {
  return [
    {
      name: "tstr/naming",
      plugins: { tstr: tstrPlugin },
      rules: namingRules(options),
    },
  ];
}

export default naming;
