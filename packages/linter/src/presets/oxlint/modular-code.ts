import type { OxlintConfig } from "oxlint";
import { type ModularCodeOptions, modularCodeRules } from "../rules/modular-code.ts";

export type { ModularCodeOptions };

export function modularCode(options?: ModularCodeOptions): OxlintConfig {
  return {
    jsPlugins: ["eslint-plugin-sonarjs"],
    rules: modularCodeRules(options),
  };
}

export default modularCode;
