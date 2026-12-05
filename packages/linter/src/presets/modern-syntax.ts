import type { PresetRules } from "../utils/preset-rules.ts";

/**
 * WHAT: Prefers property shorthand, `replaceAll` over a global regular expression, a `Set` for repeated membership
 * checks, and building a collection over copying it on every iteration.
 *
 * WHY: The newer forms say what they do, with less to read and less to get wrong.
 */
export const modernSyntaxRules: PresetRules = {
  "object-shorthand": "error",
  "unicorn/prefer-string-replace-all": "error",
  "unicorn/prefer-set-has": "error",
  "tstr/no-accumulating-spread": "error",
};
