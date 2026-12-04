import type { OxlintConfig } from "oxlint";
import { namingRules } from "../../categories/naming.ts";

export function naming(): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter"],
    rules: namingRules,
  };
}

export default naming;
