import type { OxlintConfig } from "oxlint";

export const explicitBehavior: OxlintConfig = {
  plugins: ["react"],
  rules: { eqeqeq: "error", "react/button-has-type": "error" },
};

export default explicitBehavior;
