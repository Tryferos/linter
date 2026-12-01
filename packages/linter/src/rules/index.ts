import { noEnum } from "./no-enum/no-enum.ts";
import { noProcessEnv } from "./no-process-env/no-process-env.ts";
import { noRawFetch } from "./no-raw-fetch/no-raw-fetch.ts";
import { noTypeCasts } from "./no-type-casts/no-type-casts.ts";
import { noUtilityTypes } from "./no-utility-types/no-utility-types.ts";
import { rootConfigWithoutRules } from "./root-config-without-rules/root-config-without-rules.ts";

export const rules = {
  "no-enum": noEnum,
  "no-process-env": noProcessEnv,
  "no-raw-fetch": noRawFetch,
  "no-type-casts": noTypeCasts,
  "no-utility-types": noUtilityTypes,
  "root-config-without-rules": rootConfigWithoutRules,
};
