import type { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { magicNumberOptions } from "../magic-number-options.ts";

export const namedValues: Linter.Config[] = [
  {
    name: "tstr/named-values",
    plugins: { "@typescript-eslint": tseslint.plugin },
    rules: { "@typescript-eslint/no-magic-numbers": ["error", magicNumberOptions] },
  },
];

export default namedValues;
