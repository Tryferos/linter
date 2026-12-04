import type { RootConfigWithoutRulesOptions } from "../rules/root-config-without-rules/root-config-without-rules.ts";
import { type PresetRules, withOptions } from "../utils/preset-rules.ts";

export interface MetaOptions {
  "root-config-without-rules"?: RootConfigWithoutRulesOptions;
}

/**
 * WHAT: Keeps rules out of the root lint config, so they live in presets and files named after their intent.
 *
 * WHY: Rules piled up in the root config lose the reason they were added, so nobody dares to change them.
 */
export function metaRules(options: MetaOptions = {}): PresetRules {
  return {
    "tstr/root-config-without-rules": withOptions(options["root-config-without-rules"]),
  };
}
