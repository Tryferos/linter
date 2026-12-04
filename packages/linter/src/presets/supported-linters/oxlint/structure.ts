import type { OxlintConfig } from "oxlint";
import { type StructureOptions, structureRules } from "../../categories/structure.ts";

export type { StructureOptions };

export function structure(options?: StructureOptions): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter"],
    rules: structureRules(options),
  };
}

export default structure;
