import type { RuleEntry } from "./preset-rules.ts";

export function withOptions(options: object | undefined): RuleEntry {
  return options === undefined ? "error" : ["error", options];
}
