import { noTypeCasts } from "./no-type-casts/no-type-casts.ts";
import { noUtilityTypes } from "./no-utility-types/no-utility-types.ts";
import { rootConfigWithoutRules } from "./root-config-without-rules/root-config-without-rules.ts";

export const rules = {
  "no-type-casts": noTypeCasts,
  "no-utility-types": noUtilityTypes,
  "root-config-without-rules": rootConfigWithoutRules,
};
