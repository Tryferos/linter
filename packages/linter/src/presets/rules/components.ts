import type { MainComponentFirstOptions } from "../../rules/main-component-first/main-component-first.ts";
import type { NoInlineTypeOperatorsOptions } from "../../rules/no-inline-type-operators/no-inline-type-operators.ts";
import type { PropsAboveComponentOptions } from "../../rules/props-above-component/props-above-component.ts";
import type { PresetRules } from "../preset-rules.ts";
import { withOptions } from "../with-options.ts";

export interface ComponentsOptions {
  "main-component-first"?: MainComponentFirstOptions;
  "no-inline-type-operators"?: NoInlineTypeOperatorsOptions;
  "props-above-component"?: PropsAboveComponentOptions;
}

export function componentsRules(options: ComponentsOptions = {}): PresetRules {
  return {
    "tstr/main-component-first": withOptions(options["main-component-first"]),
    "tstr/no-inline-type-operators": withOptions(options["no-inline-type-operators"]),
    "tstr/props-above-component": withOptions(options["props-above-component"]),
  };
}
