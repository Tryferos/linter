import type { PresetRules } from "../utils/preset-rules.ts";

export interface ModularCodeOptions {
  /**
   * Cognitive complexity of a function. A `switch` counts as 1, and its cases add no nesting.
   * @default 10
   */
  maxComplexity?: number;
  /**
   * Nested blocks.
   * @default 3
   */
  maxDepth?: number;
  /**
   * Nested callbacks.
   * @default 3
   */
  maxNestedCallbacks?: number;
  /**
   * Parameters of a function.
   * @default 4
   */
  maxParams?: number;
  /**
   * Lines in a file, without blank lines and comments.
   * @default 300
   */
  maxLinesPerFile?: number;
  /**
   * Lines in a function, without blank lines and comments.
   * @default 100
   */
  maxLinesPerFunction?: number;
}

/**
 * WHAT: Limits complexity, nesting, parameters and length, and bans nested ternaries, `else` after a block that ends
 * in `return`, `throw`, `continue` or `break`, and parameter reassignment, also through calls like `Object.assign`.
 *
 * WHY: Small, flat functions can be understood, tested and changed one at a time.
 */
export function modularCodeRules({
  maxComplexity = 10,
  maxDepth = 3,
  maxNestedCallbacks = 3,
  maxParams = 4,
  maxLinesPerFile = 300,
  maxLinesPerFunction = 100,
}: ModularCodeOptions = {}): PresetRules {
  return {
    "tstr/cognitive-complexity": ["error", { max: maxComplexity }],
    "max-depth": ["error", maxDepth],
    "max-nested-callbacks": ["error", maxNestedCallbacks],
    "max-params": ["error", maxParams],
    "max-lines": ["error", { max: maxLinesPerFile, skipBlankLines: true, skipComments: true }],
    "max-lines-per-function": ["error", { max: maxLinesPerFunction, skipBlankLines: true, skipComments: true }],
    "tstr/no-else-after-guard": "error",
    "no-lonely-if": "error",
    "no-nested-ternary": "error",
    "no-param-reassign": ["error", { props: true }],
    "tstr/no-param-mutation": "error",
  };
}
