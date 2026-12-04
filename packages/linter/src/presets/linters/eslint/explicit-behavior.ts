import eslintReact from "@eslint-react/eslint-plugin";
import type { Linter } from "eslint";
import { explicitBehaviorRules } from "../../explicit-behavior.ts";

export function explicitBehavior(): Linter.Config[] {
  return [
    {
      name: "tstr/explicit-behavior",
      plugins: { "@eslint-react": eslintReact },
      rules: explicitBehaviorRules.eslint,
    },
  ];
}

export default explicitBehavior;
