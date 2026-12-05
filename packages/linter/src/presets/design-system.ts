import type { ClassesToComponentOptions } from "../rules/classes-to-component/classes-to-component.ts";
import type { IconButtonTooltipOptions } from "../rules/icon-button-tooltip/icon-button-tooltip.ts";
import type { IconSizeClassesOptions } from "../rules/icon-size-classes/icon-size-classes.ts";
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
  "icon-button-tooltip"?: IconButtonTooltipOptions;
  "icon-size-classes"?: IconSizeClassesOptions;
  "classes-to-component"?: ClassesToComponentOptions;
}

/**
 * WHAT: Keeps colors, sizes and spacing on the Tailwind theme, leaves the look of UI components to the components
 * themselves, sizes icons with classes, explains icon-only buttons with a tooltip, and uses design system
 * components, like the scroll area, instead of the classes they replace.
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
    "tstr/icon-button-tooltip": withOptions(options["icon-button-tooltip"]),
    "tstr/icon-size-classes": withOptions(options["icon-size-classes"]),
    "tstr/classes-to-component": withOptions(options["classes-to-component"]),
  };
}
