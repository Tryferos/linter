import type { Linter } from "eslint";
import reactHooks from "eslint-plugin-react-hooks";
import unnecessaryEffects from "eslint-plugin-react-you-might-not-need-an-effect";
import { reactEffectsRules } from "../../react-effects.ts";

export function reactEffects(): Linter.Config[] {
  return [
    {
      name: "tstr/react-effects",
      plugins: { "react-hooks": { rules: reactHooks.rules }, "react-you-might-not-need-an-effect": unnecessaryEffects },
      rules: reactEffectsRules.eslint,
    },
  ];
}

export default reactEffects;
