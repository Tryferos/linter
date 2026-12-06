import type { OxlintConfig } from "oxlint";
import { reactEffectsRules } from "../../react-effects.ts";

export function reactEffects(): OxlintConfig {
  return {
    plugins: ["react"],
    jsPlugins: ["eslint-plugin-react-you-might-not-need-an-effect"],
    rules: reactEffectsRules.oxlint,
  };
}

export default reactEffects;
