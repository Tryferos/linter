import type { PresetRules } from "../utils/preset-rules.ts";

/**
 * WHAT: Prefers property shorthand, `replaceAll` over a global regular expression, and a `Set` for repeated
 * membership checks.
 *
 * WHY: The newer forms say what they do, with less to read and less to get wrong.
 */
export const modernSyntaxRules: PresetRules = {
  "object-shorthand": "error",
  "unicorn/prefer-string-replace-all": "error",
  "unicorn/prefer-set-has": "error",
};
