import type { OxlintConfig } from "oxlint";
import { TYPESCRIPT_FILES } from "../typescript-files.ts";
import { compilerCoveredRules, strictTypesRules } from "./strict-types-rules.ts";

/**
 * WHAT: Turns on typescript-eslint's strict and stylistic type-aware rules, and bans unsafe type assertions and
 * `void` expressions.
 *
 * WHY: `any`, unsafe assertions and unhandled promises get past the compiler and only fail at runtime.
 */
export function strictTypes(): OxlintConfig {
  return {
    plugins: ["typescript"],
    options: { typeAware: true },
    rules: strictTypesRules,
    overrides: [{ files: TYPESCRIPT_FILES, rules: compilerCoveredRules }],
  };
}

export default strictTypes;
