import { rules } from "../rules/index.ts";
import type { RuleCategory } from "../utils/create-rule.ts";
import type { ErrorRules } from "./error-rules.ts";

export function categoryRules(category: RuleCategory): ErrorRules {
  return Object.fromEntries(
    Object.entries(rules)
      .filter(([, rule]) => rule.meta.docs?.category === category)
      .map(([name]) => [`tstr/${name}`, "error"]),
  );
}
