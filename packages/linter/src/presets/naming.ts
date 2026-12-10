import type { IdentifierCasingOptions } from "../rules/identifier-casing/identifier-casing.ts";
import { type PresetRules, withOptions } from "../utils/preset-rules.ts";

export interface NamingOptions {
  "identifier-casing"?: IdentifierCasingOptions;
}

/**
 * WHAT: Requires a casing for each kind of name: camelCase or PascalCase for values and PascalCase for types by default.
 *
 * WHY: With one convention, a name shows what it refers to, and nobody has to guess how it is spelled.
 */
export function namingRules(options: NamingOptions = {}): PresetRules {
  return {
    "tstr/identifier-casing": withOptions(options["identifier-casing"]),
  };
}
