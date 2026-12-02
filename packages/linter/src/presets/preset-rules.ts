export type RuleSeverity = "error" | "off";

export interface PresetRules {
  [rule: string]: RuleSeverity | ["error", ...(number | string | object)[]];
}
