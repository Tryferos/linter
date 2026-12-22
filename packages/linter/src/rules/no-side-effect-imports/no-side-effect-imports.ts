import { createRule } from "../../utils/create-rule.ts";
import { globsSchema, matchesAnyGlob } from "../../utils/globs.ts";

/** Besides stylesheets, packages that export nothing: importing them is all they are for. */
const DEFAULT_ALLOW = ["**/*.css", "server-only", "client-only"];

export type NoSideEffectImportsOptions = {
  /**
   * Globs of import paths that may be imported for their side effect.
   * @default ["**\/*.css", "server-only", "client-only"]
   */
  allow?: string[];
};

type Options = [NoSideEffectImportsOptions];
type MessageIds = "bindName";

export const noSideEffectImports = createRule<Options, MessageIds>({
  name: "no-side-effect-imports",
  meta: {
    type: "suggestion",
    docs: {
      category: "explicit-behavior",
      description: "Require every import to bind a name, except stylesheets and other allowed paths.",
    },
    messages: {
      bindName:
        "`{{source}}` is imported only for its side effect, which the import line doesn't show. Import a named function and call it.",
    },
    schema: [{ type: "object", properties: { allow: globsSchema }, additionalProperties: false }],
  },
  defaultOptions: [{}],
  create(context, [{ allow = DEFAULT_ALLOW }]) {
    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        if (node.importKind === "type" || node.specifiers.length > 0 || matchesAnyGlob(source, allow)) return;
        context.report({ node, messageId: "bindName", data: { source } });
      },
    };
  },
});
