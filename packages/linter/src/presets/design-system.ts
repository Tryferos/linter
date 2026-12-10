import type { ClassesToComponentOptions } from "../rules/classes-to-component/classes-to-component.ts";
import type { IconButtonTooltipOptions } from "../rules/icon-button-tooltip/icon-button-tooltip.ts";
import type { IconSizeClassesOptions } from "../rules/icon-size-classes/icon-size-classes.ts";
import type { PreferUiPrimitivesOptions } from "../rules/prefer-ui-primitives/prefer-ui-primitives.ts";
import type {
  NoArbitraryValuesOptions,
  NoInlineStylesOptions,
  NoRawColorsOptions,
  NoRestyleOptions,
  NoUnknownClassesOptions,
  RequireStaticClassesOptions,
} from "../utils/shadcn-options.ts";
import { type PresetRules, withLayoutOptions, withOptions } from "../utils/preset-rules.ts";
import type { Layout } from "./layout.ts";

export interface DesignSystemOptions {
  /** Folders every rule reads. Options passed for a rule override it. */
  layout?: Layout;
  /**
   * Adds every `@shadcn/lint` rule. Without it, the preset only has its own rules, which need Tailwind but not shadcn.
   * @default true
   */
  shadcn?: boolean;
  "no-restyle"?: NoRestyleOptions;
  "no-raw-colors"?: NoRawColorsOptions;
  "no-arbitrary-values"?: NoArbitraryValuesOptions;
  "no-inline-styles"?: NoInlineStylesOptions;
  "no-unknown-classes"?: NoUnknownClassesOptions;
  "require-static-classes"?: RequireStaticClassesOptions;
  "icon-button-tooltip"?: IconButtonTooltipOptions;
  "icon-size-classes"?: IconSizeClassesOptions;
  "classes-to-component"?: ClassesToComponentOptions;
  "prefer-ui-primitives"?: PreferUiPrimitivesOptions;
}

/**
 * WHAT: Keeps colors, sizes and spacing on the Tailwind theme, leaves the look of UI components to the components
 * themselves, sizes icons with classes, explains icon-only buttons with a tooltip, and uses design system
 * components, like the scroll area or the button, instead of the classes and elements they replace.
 *
 * WHY: Pages that pick their own one-off values drift away from the design system, and a theme change no longer
 * reaches them.
 */
export function designSystemRules({ layout = {}, shadcn = true, ...options }: DesignSystemOptions = {}): PresetRules {
  const folders = { ignoredFolders: layout.vendored };
  const shadcnRules: PresetRules = {
    "shadcn/no-restyle": withOptions(options["no-restyle"]),
    "shadcn/no-raw-colors": withOptions(options["no-raw-colors"]),
    "shadcn/no-arbitrary-values": withOptions(options["no-arbitrary-values"]),
    "shadcn/no-inline-styles": withOptions(options["no-inline-styles"]),
    "shadcn/no-unknown-classes": withOptions(options["no-unknown-classes"]),
    "shadcn/require-static-classes": withOptions(options["require-static-classes"]),
  };
  return {
    ...(shadcn ? shadcnRules : {}),
    "tstr/icon-button-tooltip": withLayoutOptions(folders, options["icon-button-tooltip"]),
    "tstr/icon-size-classes": withOptions(options["icon-size-classes"]),
    "tstr/classes-to-component": withLayoutOptions(folders, options["classes-to-component"]),
    "tstr/prefer-ui-primitives": withLayoutOptions(
      { sourceRoot: layout.sourceRoot, primitiveFolders: layout.vendored },
      options["prefer-ui-primitives"],
    ),
  };
}
