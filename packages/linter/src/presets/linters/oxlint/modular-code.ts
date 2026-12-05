import type { OxlintConfig } from "oxlint";
import { type ModularCodeOptions, modularCodeRules } from "../../modular-code.ts";

export type { ModularCodeOptions };

export function modularCode(options?: ModularCodeOptions): OxlintConfig {
  return {
    jsPlugins: ["@tstr/linter", "eslint-plugin-sonarjs"],
    rules: modularCodeRules(options),
  };
}

export default modularCode;
