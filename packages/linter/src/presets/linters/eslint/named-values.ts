import type { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { type NamedValuesOptions, namedValuesRules } from "../../named-values.ts";

export type { NamedValuesOptions };

export function namedValues(options?: NamedValuesOptions): Linter.Config[] {
  return [
    {
      name: "tstr/named-values",
      plugins: { "@typescript-eslint": tseslint.plugin },
      rules: namedValuesRules(options).eslint,
    },
  ];
}

export default namedValues;
