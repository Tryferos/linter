import type { NoTypeCastsOptions } from "../rules/no-type-casts/no-type-casts.ts";
import type { NoUtilityTypesOptions } from "../rules/no-utility-types/no-utility-types.ts";
import { type PresetRules, withOptions } from "../utils/preset-rules.ts";

export interface TypesOptions {
  "no-type-casts"?: NoTypeCastsOptions;
  "no-utility-types"?: NoUtilityTypesOptions;
}

/**
 * WHAT: Bans type casts, utility types and enums, and requires JSON to be validated before it is used.
 *
 * WHY: Casts silence the compiler, utility types hide the shape the reader is looking for, and enums add runtime code
 * that plain types don't need. Parsed JSON is `any`, so a wrong shape only fails far from where it came in.
 */
export function typesRules(options: TypesOptions = {}): PresetRules {
  return {
    "tstr/no-enum": "error",
    "tstr/no-type-casts": withOptions(options["no-type-casts"]),
    "tstr/no-unvalidated-json": "error",
    "tstr/no-utility-types": withOptions(options["no-utility-types"]),
  };
}
