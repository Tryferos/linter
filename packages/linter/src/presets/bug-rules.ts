import type { PresetName } from "./tstr.ts";

/** Presets that only find bugs, so all of their rules run without `style`. */
const BUG_PRESETS = new Set<PresetName>(["strictTypes", "reactCompiler", "reactEffects", "tests"]);

/** Presets that are only about style, so they are off without it. */
export const STYLE_PRESETS = new Set<PresetName>(["naming", "models", "designSystem", "namedValues"]);

/** Rules of the other presets that find bugs. Rules that aren't listed are style. */
export const BUG_RULES = new Set([
  "eqeqeq",
  "no-param-reassign",
  "no-useless-catch",
  "preserve-caught-error",
  "react/button-has-type",
  "react/no-array-index-key",
  "@eslint-react/dom-no-missing-button-type",
  "@eslint-react/no-array-index-key",
  "tstr/list-item-children",
  "tstr/listener-teardown",
  "tstr/no-accumulating-spread",
  "tstr/no-duplicate-sibling-keys",
  "tstr/no-import-cycle",
  "tstr/no-param-mutation",
  "tstr/no-redundant-comments",
  "tstr/no-silent-catch",
  "tstr/no-swallowed-error",
  "tstr/no-type-casts",
  "tstr/no-unjustified-disable",
  "tstr/no-unvalidated-json",
]);

export function isBugRule(rule: string, preset: PresetName): boolean {
  return BUG_PRESETS.has(preset) || BUG_RULES.has(rule);
}

/** The config of a preset without its style rules. Rules it turns off stay off. */
export function withoutStyle<Config extends { rules?: object }>(preset: PresetName, config: Config): Config {
  const rules = Object.entries<unknown>({ ...config.rules }).filter(([rule, entry]) => entry === "off" || isBugRule(rule, preset));
  return { ...config, rules: Object.fromEntries(rules) };
}
