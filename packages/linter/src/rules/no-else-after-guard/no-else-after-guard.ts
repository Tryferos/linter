import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";

const EXITS = new Map<string, string>([
  [AST_NODE_TYPES.ReturnStatement, "return"],
  [AST_NODE_TYPES.ThrowStatement, "throw"],
  [AST_NODE_TYPES.ContinueStatement, "continue"],
  [AST_NODE_TYPES.BreakStatement, "break"],
]);

type MessageIds = "noElseAfterGuard";

function getExit(statement: TSESTree.Statement): string | undefined {
  const last = statement.type === AST_NODE_TYPES.BlockStatement ? statement.body.at(-1) : statement;
  return last === undefined ? undefined : EXITS.get(last.type);
}

export const noElseAfterGuard = createRule<[], MessageIds>({
  name: "no-else-after-guard",
  meta: {
    type: "suggestion",
    docs: {
      category: "modular-code",
      description: "Disallow `else` after an `if` block that ends in `return`, `throw`, `continue` or `break`.",
    },
    messages: {
      noElseAfterGuard: "The `if` block ends in `{{exit}}`, so the `else` isn't needed. Move its body after the `if`.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      IfStatement({ consequent, alternate }) {
        const exit = getExit(consequent);
        if (alternate === null || exit === undefined) return;
        context.report({ node: alternate, messageId: "noElseAfterGuard", data: { exit } });
      },
    };
  },
});
