import type { PresetRules } from "../utils/preset-rules.ts";

/**
 * WHAT: Requires models to be plain functions, imported as a namespace named after their file.
 *
 * WHY: `userModel.isAdult(user)` shows which model a rule belongs to, and plain functions are easy to test and reuse.
 */
export const modelsRules: PresetRules = {
  "tstr/model-namespace-import": "error",
  "tstr/no-model-classes": "error",
};
