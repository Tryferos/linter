import type { OxlintConfig } from "oxlint";
import { type TypesOptions, typesRules } from "../../categories/types.ts";

export type { TypesOptions };

export function types(options?: TypesOptions): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter"],
    rules: typesRules(options),
  };
}

export default types;
