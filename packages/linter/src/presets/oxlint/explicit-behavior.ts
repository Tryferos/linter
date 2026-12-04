import type { OxlintConfig } from "oxlint";

export function explicitBehavior(): OxlintConfig {
  return {
    plugins: ["react"],
    rules: { eqeqeq: "error", "react/button-has-type": "error" },
  };
}

export default explicitBehavior;
