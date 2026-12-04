import type { OxlintConfig } from "oxlint";
import { type MaintainingOptions, maintainingRules } from "../../categories/maintaining.ts";

export type { MaintainingOptions };

export function maintaining(options?: MaintainingOptions): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter"],
    rules: maintainingRules(options),
  };
}

export default maintaining;
