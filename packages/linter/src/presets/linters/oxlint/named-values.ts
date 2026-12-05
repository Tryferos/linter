import type { OxlintConfig } from "oxlint";
import { type NamedValuesOptions, namedValuesRules } from "../../named-values.ts";

export type { NamedValuesOptions };

export function namedValues(options?: NamedValuesOptions): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter"],
    rules: namedValuesRules(options).oxlint,
  };
}

export default namedValues;
