import type { NoSideEffectImportsOptions } from "../rules/no-side-effect-imports/no-side-effect-imports.ts";
import { type RulesPerLinter, withOptions } from "../utils/preset-rules.ts";

export interface ExplicitBehaviorOptions {
  "no-side-effect-imports"?: NoSideEffectImportsOptions;
}

/**
 * WHAT: Requires `===`, an explicit `type` on every `<button>`, a name on every import except stylesheets, and keys that
 * aren't array indexes.
 *
 * WHY: Each has a hidden default: `==` converts its operands, a button without a type submits its form, an import
 * without a name runs code the import line doesn't show, and an index key gives an item's state to whichever item
 * moves into its place.
 *
 * In oxlint it turns off `import/no-unassigned-import`, which `no-side-effect-imports` replaces with a stylesheet
 * exception.
 */
export function explicitBehaviorRules(options: ExplicitBehaviorOptions = {}): RulesPerLinter {
  const sideEffectImports = withOptions(options["no-side-effect-imports"]);
  return {
    oxlint: {
      eqeqeq: "error",
      "react/button-has-type": "error",
      "react/no-array-index-key": "error",
      "tstr/no-side-effect-imports": sideEffectImports,
      "import/no-unassigned-import": "off",
    },
    eslint: {
      eqeqeq: "error",
      "@eslint-react/dom-no-missing-button-type": "error",
      "@eslint-react/no-array-index-key": "error",
      "tstr/no-side-effect-imports": sideEffectImports,
    },
  };
}
