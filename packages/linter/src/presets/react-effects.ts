import type { NoRestrictedEffectCallsOptions } from "../rules/no-restricted-effect-calls/no-restricted-effect-calls.ts";
import { type PresetRules, type RulesPerLinter, withOptions } from "../utils/preset-rules.ts";

export interface ReactEffectsOptions {
  "no-restricted-effect-calls"?: NoRestrictedEffectCallsOptions;
}

const EFFECT_PLUGIN = "react-you-might-not-need-an-effect";

/** The rules of `eslint-plugin-react-you-might-not-need-an-effect`, each a case from React's "You Might Not Need an Effect". */
const unnecessaryEffectRules: PresetRules = Object.fromEntries(
  [
    "no-derived-state",
    "no-chain-state-updates",
    "no-event-handler",
    "no-adjust-state-on-prop-change",
    "no-reset-all-state-on-prop-change",
    "no-pass-live-state-to-parent",
    "no-pass-data-to-parent",
    "no-external-store-subscription",
    "no-initialize-state",
  ].map((rule) => [`${EFFECT_PLUGIN}/${rule}`, "error"]),
);

/**
 * WHAT: Reports effects that React's "You Might Not Need an Effect" replaces: state derived or reset in an effect,
 * chains of state updates, event logic, data passed to a parent, store subscriptions, and `setState` called
 * synchronously in an effect, and data fetching. Requires complete effect dependencies, which the other checks rely
 * on.
 *
 * WHY: An effect runs after rendering, so state set in it renders twice and shows a stale value in between, and logic
 * spread over effects runs in an order nobody wrote down. Most effects only exist to keep two pieces of state in sync.
 */
export function reactEffectsRules(options: ReactEffectsOptions = {}): RulesPerLinter {
  const ownRules: PresetRules = {
    ...unnecessaryEffectRules,
    "tstr/no-restricted-effect-calls": withOptions(options["no-restricted-effect-calls"]),
  };
  return {
    oxlint: { "react/exhaustive-deps": "error", "react/set-state-in-effect": "error", ...ownRules },
    eslint: { "react-hooks/exhaustive-deps": "error", "react-hooks/set-state-in-effect": "error", ...ownRules },
  };
}
