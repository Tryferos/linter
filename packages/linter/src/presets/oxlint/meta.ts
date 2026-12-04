import type { OxlintConfig } from "oxlint";
import { type MetaOptions, metaRules } from "../rules/meta.ts";

export type { MetaOptions };

export function meta(options?: MetaOptions): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter"],
    rules: metaRules(options),
  };
}

export default meta;
