import type { NoUnjustifiedDisableOptions } from "../rules/no-unjustified-disable/no-unjustified-disable.ts";
import type { RootConfigWithoutRulesOptions } from "../rules/root-config-without-rules/root-config-without-rules.ts";
import { type PresetRules, withOptions } from "../utils/preset-rules.ts";

export interface MetaOptions {
  "no-unjustified-disable"?: NoUnjustifiedDisableOptions;
  "root-config-without-rules"?: RootConfigWithoutRulesOptions;
}

/**
 * WHAT: Keeps rules out of the root lint config, so they live in presets and files named after their intent, and
 * requires comments that turn a rule off to name it, give a reason and cover only the lines that need it.
 *
 * WHY: Rules piled up in the root config lose the reason they were added, so nobody dares to change them. A comment
 * that turns everything off makes every other rule optional.
 */
export function metaRules(options: MetaOptions = {}): PresetRules {
  return {
    "tstr/no-unjustified-disable": withOptions(options["no-unjustified-disable"]),
    "tstr/root-config-without-rules": withOptions(options["root-config-without-rules"]),
  };
}
