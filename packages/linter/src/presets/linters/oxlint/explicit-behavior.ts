import type { OxlintConfig } from "oxlint";
import { explicitBehaviorRules } from "../../explicit-behavior.ts";

export function explicitBehavior(): OxlintConfig {
  return {
    plugins: ["react"],
    rules: explicitBehaviorRules.oxlint,
  };
}

export default explicitBehavior;
