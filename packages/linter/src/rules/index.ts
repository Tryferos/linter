import { identifierCasing } from "./identifier-casing/identifier-casing.ts";
import { noEnum } from "./no-enum/no-enum.ts";
import { noLiteralDuration } from "./no-literal-duration/no-literal-duration.ts";
import { noLiteralHttpStatus } from "./no-literal-http-status/no-literal-http-status.ts";
import { noProcessEnv } from "./no-process-env/no-process-env.ts";
import { noRawFetch } from "./no-raw-fetch/no-raw-fetch.ts";
import { noTypeCasts } from "./no-type-casts/no-type-casts.ts";
import { noUtilityTypes } from "./no-utility-types/no-utility-types.ts";
import { rootConfigWithoutRules } from "./root-config-without-rules/root-config-without-rules.ts";
import { scrollAreaOnly } from "./scroll-area-only/scroll-area-only.ts";

export const rules = {
  "identifier-casing": identifierCasing,
  "no-enum": noEnum,
  "no-literal-duration": noLiteralDuration,
  "no-literal-http-status": noLiteralHttpStatus,
  "no-process-env": noProcessEnv,
  "no-raw-fetch": noRawFetch,
  "no-type-casts": noTypeCasts,
  "no-utility-types": noUtilityTypes,
  "root-config-without-rules": rootConfigWithoutRules,
  "scroll-area-only": scrollAreaOnly,
};
