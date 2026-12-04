import type { OxlintConfig } from "oxlint";

/**
 * WHAT: Requires `===` and an explicit `type` on every `<button>`.
 *
 * WHY: Both have a surprising default: `==` converts its operands, and a button without a type submits its form.
 */
export function explicitBehavior(): OxlintConfig {
  return {
    plugins: ["react"],
    rules: { eqeqeq: "error", "react/button-has-type": "error" },
  };
}

export default explicitBehavior;
