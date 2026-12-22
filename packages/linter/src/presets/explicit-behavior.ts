import type { NoSideEffectImportsOptions } from "../rules/no-side-effect-imports/no-side-effect-imports.ts";
import { type RulesPerLinter, withOptions } from "../utils/preset-rules.ts";

export interface ExplicitBehaviorOptions {
  "no-side-effect-imports"?: NoSideEffectImportsOptions;
}

/**
 * WHAT: Requires `===`, an explicit `type` on every `<button>`, a name on every import except stylesheets, keys that
 * aren't array indexes or a sibling's key, `.catch` handlers and `catch` blocks that do something with the error, a `cause` on errors thrown from them, `<li>` in lists, and a
 * way to stop global listeners and intervals.
 *
 * WHY: Each has a hidden default: `==` converts its operands, a button without a type submits its form, an import
 * without a name runs code the import line doesn't show, an index key gives an item's state to whichever item
 * moves into its place, a key shared by siblings lets React drop one, `.catch(() => undefined)` turns a failure into
 * nothing, other elements in a list fall out of its item count, and a listener without a teardown outlives its caller.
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
      "tstr/list-item-children": "error",
      "tstr/listener-teardown": "error",
      "tstr/no-duplicate-sibling-keys": "error",
      "tstr/no-side-effect-imports": sideEffectImports,
      "tstr/no-silent-catch": "error",
      "tstr/no-swallowed-error": "error",
      "no-useless-catch": "error",
      "preserve-caught-error": "error",
      "import/no-unassigned-import": "off",
    },
    eslint: {
      eqeqeq: "error",
      "@eslint-react/dom-no-missing-button-type": "error",
      "@eslint-react/no-array-index-key": "error",
      "tstr/list-item-children": "error",
      "tstr/listener-teardown": "error",
      "tstr/no-duplicate-sibling-keys": "error",
      "tstr/no-side-effect-imports": sideEffectImports,
      "tstr/no-silent-catch": "error",
      "tstr/no-swallowed-error": "error",
      "no-useless-catch": "error",
      "preserve-caught-error": "error",
    },
  };
}
