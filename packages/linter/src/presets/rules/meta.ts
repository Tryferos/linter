import type { RootConfigWithoutRulesOptions } from "../../rules/root-config-without-rules/root-config-without-rules.ts";
import type { PresetRules } from "../preset-rules.ts";
import { withOptions } from "../with-options.ts";

export interface MetaOptions {
  "root-config-without-rules"?: RootConfigWithoutRulesOptions;
}

export function metaRules(options: MetaOptions = {}): PresetRules {
  return {
    "tstr/root-config-without-rules": withOptions(options["root-config-without-rules"]),
  };
}
