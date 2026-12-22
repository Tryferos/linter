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

/** Rule options from the layout, overridden by the ones passed for the rule. Unset values are left to the rule. */
export function withLayoutOptions(fromLayout: object, explicit: object | undefined): RuleEntry {
  const options = Object.entries<unknown>({ ...fromLayout, ...explicit }).filter(([, value]) => value !== undefined);
  const merged = Object.fromEntries(options);
  return Object.keys(merged).length === 0 ? "error" : ["error", merged];
}
