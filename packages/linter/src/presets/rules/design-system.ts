import type { ScrollAreaOnlyOptions } from "../../rules/scroll-area-only/scroll-area-only.ts";
import type { PresetRules } from "../preset-rules.ts";
import type {
  NoArbitraryValuesOptions,
  NoInlineStylesOptions,
  NoRawColorsOptions,
  NoRestyleOptions,
  NoUnknownClassesOptions,
  RequireStaticClassesOptions,
} from "../shadcn-options.ts";
import { withOptions } from "../with-options.ts";

export interface DesignSystemOptions {
  "no-restyle"?: NoRestyleOptions;
  "no-raw-colors"?: NoRawColorsOptions;
  "no-arbitrary-values"?: NoArbitraryValuesOptions;
  "no-inline-styles"?: NoInlineStylesOptions;
  "no-unknown-classes"?: NoUnknownClassesOptions;
  "require-static-classes"?: RequireStaticClassesOptions;
  "scroll-area-only"?: ScrollAreaOnlyOptions;
}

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
