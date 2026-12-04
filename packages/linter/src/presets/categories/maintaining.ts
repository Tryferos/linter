import type { NoLiteralDurationOptions } from "../../rules/no-literal-duration/no-literal-duration.ts";
import type { NoLiteralHttpStatusOptions } from "../../rules/no-literal-http-status/no-literal-http-status.ts";
import type { NoProcessEnvOptions } from "../../rules/no-process-env/no-process-env.ts";
import type { NoRawFetchOptions } from "../../rules/no-raw-fetch/no-raw-fetch.ts";
import type { PresetRules } from "../preset-rules.ts";
import { withOptions } from "../with-options.ts";

export interface MaintainingOptions {
  "no-literal-duration"?: NoLiteralDurationOptions;
  "no-literal-http-status"?: NoLiteralHttpStatusOptions;
  "no-process-env"?: NoProcessEnvOptions;
  "no-raw-fetch"?: NoRawFetchOptions;
}

export function maintainingRules(options: MaintainingOptions = {}): PresetRules {
  return {
    "tstr/no-literal-duration": withOptions(options["no-literal-duration"]),
    "tstr/no-literal-http-status": withOptions(options["no-literal-http-status"]),
    "tstr/no-process-env": withOptions(options["no-process-env"]),
    "tstr/no-raw-fetch": withOptions(options["no-raw-fetch"]),
  };
}
