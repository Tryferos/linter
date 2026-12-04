import type { PresetRules } from "../utils/preset-rules.ts";

/**
 * WHAT: Requires camelCase or PascalCase for values and PascalCase for types.
 *
 * WHY: With one convention, a name shows what it refers to, and nobody has to guess how it is spelled.
 */
export const namingRules: PresetRules = {
  "tstr/identifier-casing": "error",
};
