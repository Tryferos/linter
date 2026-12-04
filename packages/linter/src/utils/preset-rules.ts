export type RuleEntry = "error" | "off" | ["error", ...(number | string | object)[]];

export interface PresetRules {
  [rule: string]: RuleEntry;
}

export function withOptions(options: object | undefined): RuleEntry {
  return options === undefined ? "error" : ["error", options];
}
