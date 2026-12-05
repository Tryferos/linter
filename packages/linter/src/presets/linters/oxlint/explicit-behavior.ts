import type { OxlintConfig } from "oxlint";
import { type ExplicitBehaviorOptions, explicitBehaviorRules } from "../../explicit-behavior.ts";

export type { ExplicitBehaviorOptions };

export function explicitBehavior(options?: ExplicitBehaviorOptions): OxlintConfig {
  return {
    plugins: ["react", "import"],
    jsPlugins: ["@tstr/linter"],
    rules: explicitBehaviorRules(options).oxlint,
  };
}

export default explicitBehavior;
