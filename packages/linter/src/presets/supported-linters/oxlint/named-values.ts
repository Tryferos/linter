import type { OxlintConfig } from "oxlint";
import { magicNumberOptions, type NamedValuesOptions } from "../../categories/named-values.ts";

export type { NamedValuesOptions };

export function namedValues(options?: NamedValuesOptions): OxlintConfig {
  return {
    rules: { "no-magic-numbers": ["error", magicNumberOptions(options)] },
  };
}

export default namedValues;
