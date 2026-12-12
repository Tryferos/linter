import type { NoLiteralComparisonOptions } from "../rules/no-literal-comparison/no-literal-comparison.ts";
import { type RulesPerLinter, withOptions } from "../utils/preset-rules.ts";

export interface NamedValuesOptions {
  /**
   * Numbers allowed without a name.
   * @default [0, 1, -1]
   */
  ignore?: number[];
  "no-literal-comparison"?: NoLiteralComparisonOptions;
}

/**
 * WHAT: Requires a named constant for every number, except the ones in `ignore`, for every string compared with
 * `===`, and a named condition for every comparison in an `if`, except `null`, `undefined` and empty-length guards.
 *
 * WHY: A bare `42` or `"draft"` doesn't say what it means or which other copy has to change with it, and
 * `if (trip.status === statuses.draft)` makes the reader work out the meaning `isDraft` would state.
 */
export function namedValuesRules({
  ignore = [0, 1, -1],
  "no-literal-comparison": literalComparison,
}: NamedValuesOptions = {}): RulesPerLinter {
  const options = { ignore, enforceConst: true, ignoreNumericLiteralTypes: true, ignoreTypeIndexes: true };
  const comparison = withOptions(literalComparison);
  return {
    oxlint: {
      "no-magic-numbers": ["error", options],
      "tstr/no-literal-comparison": comparison,
      "tstr/named-conditions": "error",
    },
    eslint: {
      "@typescript-eslint/no-magic-numbers": ["error", options],
      "tstr/no-literal-comparison": comparison,
      "tstr/named-conditions": "error",
    },
  };
}
