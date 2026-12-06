import type { OxlintConfig } from "oxlint";
import { type ReactEffectsOptions, reactEffectsRules } from "../../react-effects.ts";

export type { ReactEffectsOptions };

export function reactEffects(options?: ReactEffectsOptions): OxlintConfig {
  return {
    plugins: ["react"],
    jsPlugins: ["@tstr/linter", "eslint-plugin-react-you-might-not-need-an-effect"],
    rules: reactEffectsRules(options).oxlint,
  };
}

export default reactEffects;
