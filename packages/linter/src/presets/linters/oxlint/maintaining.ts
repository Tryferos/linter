import type { OxlintConfig } from "oxlint";
import type { PreferredApi } from "../../../rules/preferred-apis/preferred-apis.ts";
import { type MaintainingOptions, maintainingRules } from "../../maintaining.ts";

export type { MaintainingOptions, PreferredApi };

export function maintaining(options?: MaintainingOptions): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter"],
    rules: maintainingRules(options),
  };
}

export default maintaining;
