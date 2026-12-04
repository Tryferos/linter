import type { RulesPerLinter } from "../utils/preset-rules.ts";

/**
 * WHAT: Requires `===` and an explicit `type` on every `<button>`.
 *
 * WHY: Both have a surprising default: `==` converts its operands, and a button without a type submits its form.
 */
export const explicitBehaviorRules: RulesPerLinter = {
  oxlint: { eqeqeq: "error", "react/button-has-type": "error" },
  eslint: { eqeqeq: "error", "@eslint-react/dom-no-missing-button-type": "error" },
};
