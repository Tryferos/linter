import type { OxlintConfig } from "oxlint";
import {
  type ComponentsOptions,
  componentsRules,
  jsxRuntimeRules,
  notRefreshedFiles,
  onlyExportComponentsEntry,
  typeAliasRules,
} from "../../components.ts";

export type { ComponentsOptions };

export function components(options?: ComponentsOptions): OxlintConfig {
  return {
    plugins: ["typescript", "react"],
    jsPlugins: ["@tstr/linter"],
    rules: {
      ...componentsRules(options),
      ...typeAliasRules.oxlint,
      ...jsxRuntimeRules,
      "react/only-export-components": onlyExportComponentsEntry(options?.layout),
    },
    overrides: [{ files: notRefreshedFiles(options?.layout), rules: { "react/only-export-components": "off" } }],
  };
}

export default components;
