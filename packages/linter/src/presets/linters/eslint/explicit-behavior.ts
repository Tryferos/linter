import eslintReact from "@eslint-react/eslint-plugin";
import type { Linter } from "eslint";
import { builtinRules } from "eslint/use-at-your-own-risk";
import { type ExplicitBehaviorOptions, explicitBehaviorRules } from "../../explicit-behavior.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { ExplicitBehaviorOptions };

/** ESLint has the rule since 9.35. */
const CAUSE_RULE = "preserve-caught-error";

export function explicitBehavior(options?: ExplicitBehaviorOptions): Linter.Config[] {
  // oxlint-disable-next-line typescript/no-deprecated -- ESLint has no other way to ask which rules it has
  const hasCauseRule = builtinRules.has(CAUSE_RULE);
  const { [CAUSE_RULE]: preserveCause = "off", ...rules } = explicitBehaviorRules(options).eslint;
  return [
    {
      name: "tstr/explicit-behavior",
      plugins: { tstr: tstrPlugin, "@eslint-react": eslintReact },
      rules: hasCauseRule ? { ...rules, [CAUSE_RULE]: preserveCause } : rules,
    },
  ];
}

export default explicitBehavior;
