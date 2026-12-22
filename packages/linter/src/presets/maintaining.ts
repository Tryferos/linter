import type { NoConsoleOptions } from "../rules/no-console/no-console.ts";
import type { NoLiteralDurationOptions } from "../rules/no-literal-duration/no-literal-duration.ts";
import type { NoLiteralHttpStatusOptions } from "../rules/no-literal-http-status/no-literal-http-status.ts";
import type { NoLiteralOffsetOptions } from "../rules/no-literal-offset/no-literal-offset.ts";
import type { NoProcessEnvOptions } from "../rules/no-process-env/no-process-env.ts";
import type { NoRawFetchOptions } from "../rules/no-raw-fetch/no-raw-fetch.ts";
import type { PreferredApisOptions } from "../rules/preferred-apis/preferred-apis.ts";
import { type PresetRules, withOptions } from "../utils/preset-rules.ts";

export interface MaintainingOptions {
  "no-console"?: NoConsoleOptions;
  "no-literal-duration"?: NoLiteralDurationOptions;
  "no-literal-http-status"?: NoLiteralHttpStatusOptions;
  "no-literal-offset"?: NoLiteralOffsetOptions;
  "no-process-env"?: NoProcessEnvOptions;
  "no-raw-fetch"?: NoRawFetchOptions;
  "preferred-apis"?: PreferredApisOptions;
}

/**
 * WHAT: Requires names for HTTP statuses, durations and animation offsets, and one module each for environment
 * variables, `fetch` calls and logging, and the project's own replacements for the APIs it lists. Bans commented-out code and
 * comments that repeat the next line.
 *
 * WHY: Values and access points scattered over the code drift apart, and changing one means finding them all.
 */
export function maintainingRules(options: MaintainingOptions = {}): PresetRules {
  return {
    "tstr/no-console": withOptions(options["no-console"]),
    "tstr/no-literal-duration": withOptions(options["no-literal-duration"]),
    "tstr/no-literal-http-status": withOptions(options["no-literal-http-status"]),
    "tstr/no-literal-offset": withOptions(options["no-literal-offset"]),
    "tstr/no-process-env": withOptions(options["no-process-env"]),
    "tstr/no-raw-fetch": withOptions(options["no-raw-fetch"]),
    "tstr/no-redundant-comments": "error",
    "tstr/preferred-apis": withOptions(options["preferred-apis"]),
  };
}
