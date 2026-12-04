import type { ScrollAreaOnlyOptions } from "../rules/scroll-area-only/scroll-area-only.ts";
import type {
  NoArbitraryValuesOptions,
  NoInlineStylesOptions,
  NoRawColorsOptions,
  NoRestyleOptions,
  NoUnknownClassesOptions,
  RequireStaticClassesOptions,
} from "../utils/shadcn-options.ts";
import { type PresetRules, withOptions } from "../utils/preset-rules.ts";

export interface DesignSystemOptions {
  "no-restyle"?: NoRestyleOptions;
  "no-raw-colors"?: NoRawColorsOptions;
  "no-arbitrary-values"?: NoArbitraryValuesOptions;
  "no-inline-styles"?: NoInlineStylesOptions;
  "no-unknown-classes"?: NoUnknownClassesOptions;
  "require-static-classes"?: RequireStaticClassesOptions;
  "scroll-area-only"?: ScrollAreaOnlyOptions;
}

/**
 * WHAT: Keeps colors, sizes and spacing on the Tailwind theme, leaves the look of UI components to the components
 * themselves, and scrolls through the scroll area component.
 *
 * WHY: Pages that pick their own one-off values drift away from the design system, and a theme change no longer
 * reaches them.
 */
export function designSystemRules(options: DesignSystemOptions = {}): PresetRules {
  return {
    "shadcn/no-restyle": withOptions(options["no-restyle"]),
    "shadcn/no-raw-colors": withOptions(options["no-raw-colors"]),
    "shadcn/no-arbitrary-values": withOptions(options["no-arbitrary-values"]),
    "shadcn/no-inline-styles": withOptions(options["no-inline-styles"]),
    "shadcn/no-unknown-classes": withOptions(options["no-unknown-classes"]),
    "shadcn/require-static-classes": withOptions(options["require-static-classes"]),
    "tstr/scroll-area-only": withOptions(options["scroll-area-only"]),
  };
}
