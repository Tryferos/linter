import type { NoSideEffectImportsOptions } from "../rules/no-side-effect-imports/no-side-effect-imports.ts";
import { type RulesPerLinter, withOptions } from "../utils/preset-rules.ts";

export interface ExplicitBehaviorOptions {
  "no-side-effect-imports"?: NoSideEffectImportsOptions;
}

/**
 * WHAT: Requires `===`, an explicit `type` on every `<button>`, and a name on every import except stylesheets.
 *
 * WHY: Each has a hidden default: `==` converts its operands, a button without a type submits its form, and an import
 * without a name runs code the import line doesn't show.
 */
export function explicitBehaviorRules(options: ExplicitBehaviorOptions = {}): RulesPerLinter {
  const sideEffectImports = withOptions(options["no-side-effect-imports"]);
  return {
    oxlint: { eqeqeq: "error", "react/button-has-type": "error", "tstr/no-side-effect-imports": sideEffectImports },
    eslint: {
      eqeqeq: "error",
      "@eslint-react/dom-no-missing-button-type": "error",
      "tstr/no-side-effect-imports": sideEffectImports,
    },
  };
}
