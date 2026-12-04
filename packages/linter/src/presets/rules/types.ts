import type { NoTypeCastsOptions } from "../../rules/no-type-casts/no-type-casts.ts";
import type { NoUtilityTypesOptions } from "../../rules/no-utility-types/no-utility-types.ts";
import type { PresetRules } from "../preset-rules.ts";
import { withOptions } from "../with-options.ts";

export interface TypesOptions {
  "no-type-casts"?: NoTypeCastsOptions;
  "no-utility-types"?: NoUtilityTypesOptions;
}

export function typesRules(options: TypesOptions = {}): PresetRules {
  return {
    "tstr/no-enum": "error",
    "tstr/no-type-casts": withOptions(options["no-type-casts"]),
    "tstr/no-utility-types": withOptions(options["no-utility-types"]),
  };
}
