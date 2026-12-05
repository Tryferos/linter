import type { MainComponentFirstOptions } from "../rules/main-component-first/main-component-first.ts";
import type { NoInlineTypeOperatorsOptions } from "../rules/no-inline-type-operators/no-inline-type-operators.ts";
import type { PropsAboveComponentOptions } from "../rules/props-above-component/props-above-component.ts";
import { type PresetRules, type RulesPerLinter, withOptions } from "../utils/preset-rules.ts";

export interface ComponentsOptions {
  "main-component-first"?: MainComponentFirstOptions;
  "no-inline-type-operators"?: NoInlineTypeOperatorsOptions;
  "props-above-component"?: PropsAboveComponentOptions;
}

/**
 * WHAT: Puts a file's main component first, with its named props type directly above it, and keeps helpers small and
 * type logic out of component files. Object types are declared with `type`, the only form `props-above-component` reads.
 *
 * WHY: A component file reads top to bottom: what it takes, what it renders, then the details.
 */
export function componentsRules(options: ComponentsOptions = {}): PresetRules {
  return {
    "tstr/main-component-first": withOptions(options["main-component-first"]),
    "tstr/no-inline-type-operators": withOptions(options["no-inline-type-operators"]),
    "tstr/props-above-component": withOptions(options["props-above-component"]),
  };
}

export const typeAliasRules: RulesPerLinter = {
  oxlint: { "typescript/consistent-type-definitions": ["error", "type"] },
  eslint: { "@typescript-eslint/consistent-type-definitions": ["error", "type"] },
};
