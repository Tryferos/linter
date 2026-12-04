import type { OxlintConfig } from "oxlint";
import { modelsRules } from "../../categories/models.ts";

export function models(): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter"],
    rules: modelsRules,
  };
}

export default models;
