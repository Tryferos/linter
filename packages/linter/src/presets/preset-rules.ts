export type RuleEntry = "error" | "off" | ["error", ...(number | string | object)[]];

export interface PresetRules {
  [rule: string]: RuleEntry;
}
