import eslintReact from "@eslint-react/eslint-plugin";
import type { Linter } from "eslint";

/**
 * WHAT: Requires `===` and an explicit `type` on every `<button>`.
 *
 * WHY: Both have a surprising default: `==` converts its operands, and a button without a type submits its form.
 */
export function explicitBehavior(): Linter.Config[] {
  return [
    {
      name: "tstr/explicit-behavior",
      plugins: { "@eslint-react": eslintReact },
      rules: { eqeqeq: "error", "@eslint-react/dom-no-missing-button-type": "error" },
    },
  ];
}

export default explicitBehavior;
