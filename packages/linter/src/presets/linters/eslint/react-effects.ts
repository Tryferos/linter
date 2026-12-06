import type { Linter } from "eslint";
import reactHooks from "eslint-plugin-react-hooks";
import unnecessaryEffects from "eslint-plugin-react-you-might-not-need-an-effect";
import { type ReactEffectsOptions, reactEffectsRules } from "../../react-effects.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { ReactEffectsOptions };

export function reactEffects(options?: ReactEffectsOptions): Linter.Config[] {
  return [
    {
      name: "tstr/react-effects",
      plugins: {
        tstr: tstrPlugin,
        "react-hooks": { rules: reactHooks.rules },
        "react-you-might-not-need-an-effect": unnecessaryEffects,
      },
      rules: reactEffectsRules(options).eslint,
    },
  ];
}

export default reactEffects;
