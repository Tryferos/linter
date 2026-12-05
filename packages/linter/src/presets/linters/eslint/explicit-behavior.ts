import eslintReact from "@eslint-react/eslint-plugin";
import type { Linter } from "eslint";
import { type ExplicitBehaviorOptions, explicitBehaviorRules } from "../../explicit-behavior.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { ExplicitBehaviorOptions };

export function explicitBehavior(options?: ExplicitBehaviorOptions): Linter.Config[] {
  return [
    {
      name: "tstr/explicit-behavior",
      plugins: { tstr: tstrPlugin, "@eslint-react": eslintReact },
      rules: explicitBehaviorRules(options).eslint,
    },
  ];
}

export default explicitBehavior;
