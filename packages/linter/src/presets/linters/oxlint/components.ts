import type { OxlintConfig } from "oxlint";
import { type ComponentsOptions, componentsRules, jsxRuntimeRules, typeAliasRules } from "../../components.ts";

export type { ComponentsOptions };

export function components(options?: ComponentsOptions): OxlintConfig {
  return {
    plugins: ["typescript", "react"],
    jsPlugins: ["@tstr/linter"],
    rules: { ...componentsRules(options), ...typeAliasRules.oxlint, ...jsxRuntimeRules },
  };
}

export default components;
