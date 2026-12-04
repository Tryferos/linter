import eslintReact from "@eslint-react/eslint-plugin";
import type { Linter } from "eslint";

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
