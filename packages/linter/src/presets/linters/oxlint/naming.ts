import type { OxlintConfig } from "oxlint";
import { type NamingOptions, namingRules } from "../../naming.ts";

export type { NamingOptions };

export function naming(options?: NamingOptions): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter"],
    rules: namingRules(options),
  };
}

export default naming;
