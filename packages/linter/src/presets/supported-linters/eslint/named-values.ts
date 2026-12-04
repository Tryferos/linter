import type { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { magicNumberOptions, type NamedValuesOptions } from "../../categories/named-values.ts";

export type { NamedValuesOptions };

export function namedValues(options?: NamedValuesOptions): Linter.Config[] {
  return [
    {
      name: "tstr/named-values",
      plugins: { "@typescript-eslint": tseslint.plugin },
      rules: { "@typescript-eslint/no-magic-numbers": ["error", magicNumberOptions(options)] },
    },
  ];
}

export default namedValues;
