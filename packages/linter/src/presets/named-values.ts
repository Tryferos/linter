import type { RulesPerLinter } from "../utils/preset-rules.ts";

export interface NamedValuesOptions {
  /**
   * Numbers allowed without a name.
   * @default [0, 1, -1]
   */
  ignore?: number[];
}

/**
 * WHAT: Requires a named constant for every number, except the ones in `ignore`.
 *
 * WHY: A bare `42` doesn't say what it means or which other `42` has to change with it.
 */
export function namedValuesRules({ ignore = [0, 1, -1] }: NamedValuesOptions = {}): RulesPerLinter {
  const options = { ignore, enforceConst: true, ignoreNumericLiteralTypes: true, ignoreTypeIndexes: true };
  return {
    oxlint: { "no-magic-numbers": ["error", options] },
    eslint: { "@typescript-eslint/no-magic-numbers": ["error", options] },
  };
}
