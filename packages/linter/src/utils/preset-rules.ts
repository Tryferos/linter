export type RuleEntry = "error" | "off" | ["error", ...(number | string | object)[]];

export interface PresetRules {
  [rule: string]: RuleEntry;
}

/** For presets whose rules have other names in each linter. */
export interface RulesPerLinter {
  oxlint: PresetRules;
  eslint: PresetRules;
}

export function withOptions(options: object | undefined): RuleEntry {
  return options === undefined ? "error" : ["error", options];
}
