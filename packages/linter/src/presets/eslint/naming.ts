import type { Linter } from "eslint";
import { namingRules } from "../rules/naming.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export function naming(): Linter.Config[] {
  return [
    {
      name: "tstr/naming",
      plugins: { tstr: tstrPlugin },
      rules: namingRules,
    },
  ];
}

export default naming;
