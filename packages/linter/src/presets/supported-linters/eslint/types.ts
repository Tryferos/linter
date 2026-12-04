import type { Linter } from "eslint";
import { type TypesOptions, typesRules } from "../../categories/types.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { TypesOptions };

export function types(options?: TypesOptions): Linter.Config[] {
  return [
    {
      name: "tstr/types",
      plugins: { tstr: tstrPlugin },
      rules: typesRules(options),
    },
  ];
}

export default types;
