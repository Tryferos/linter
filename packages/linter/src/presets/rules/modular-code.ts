import type { PresetRules } from "../preset-rules.ts";

export interface ModularCodeOptions {
  /**
   * Cyclomatic and cognitive complexity of a function. A `switch` counts as 1, however many cases it has.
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
   * @default 3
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

export function modularCodeRules({
  maxComplexity = 10,
  maxDepth = 3,
  maxNestedCallbacks = 3,
  maxParams = 3,
  maxLinesPerFile = 300,
  maxLinesPerFunction = 100,
}: ModularCodeOptions = {}): PresetRules {
  return {
    complexity: ["error", { max: maxComplexity, variant: "modified" }],
    "sonarjs/cognitive-complexity": ["error", maxComplexity],
    "max-depth": ["error", maxDepth],
    "max-nested-callbacks": ["error", maxNestedCallbacks],
    "max-params": ["error", maxParams],
    "max-lines": ["error", { max: maxLinesPerFile, skipBlankLines: true, skipComments: true }],
    "max-lines-per-function": ["error", { max: maxLinesPerFunction, skipBlankLines: true, skipComments: true }],
    "no-else-return": ["error", { allowElseIf: false }],
    "no-lonely-if": "error",
    "no-nested-ternary": "error",
    "no-param-reassign": ["error", { props: true }],
  };
}
