import type { OxlintConfig } from "oxlint";
import { type ComponentsOptions, componentsRules } from "../../categories/components.ts";

export type { ComponentsOptions };

export function components(options?: ComponentsOptions): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter"],
    rules: componentsRules(options),
  };
}

export default components;
