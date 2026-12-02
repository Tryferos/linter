import type { PresetRules } from "./preset-rules.ts";

const MAX_COMPLEXITY = 10;
const MAX_DEPTH = 3;
const MAX_NESTED_CALLBACKS = 3;
const MAX_PARAMS = 3;
const MAX_LINES_PER_FILE = 300;
const MAX_LINES_PER_FUNCTION = 100;

export const modularCodeRules: PresetRules = {
  complexity: ["error", MAX_COMPLEXITY],
  "sonarjs/cognitive-complexity": ["error", MAX_COMPLEXITY],
  "max-depth": ["error", MAX_DEPTH],
  "max-nested-callbacks": ["error", MAX_NESTED_CALLBACKS],
  "max-params": ["error", MAX_PARAMS],
  "max-lines": ["error", { max: MAX_LINES_PER_FILE, skipBlankLines: true, skipComments: true }],
  "max-lines-per-function": ["error", { max: MAX_LINES_PER_FUNCTION, skipBlankLines: true, skipComments: true }],
  "no-else-return": ["error", { allowElseIf: false }],
  "no-lonely-if": "error",
  "no-nested-ternary": "error",
  "no-param-reassign": ["error", { props: true }],
};
