import type { OxlintConfig } from "oxlint";
import { type ComponentsOptions, componentsRules, typeAliasRules } from "../../components.ts";

export type { ComponentsOptions };

export function components(options?: ComponentsOptions): OxlintConfig {
  return {
    plugins: ["typescript"],
    jsPlugins: ["@tstr/linter"],
    rules: { ...componentsRules(options), ...typeAliasRules.oxlint },
  };
}

export default components;
