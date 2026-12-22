import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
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

/** A chained `else if` is part of its parent's `else`, so there is no place after it. */
function isInBlock({ parent }: TSESTree.IfStatement): boolean {
  return parent.type === AST_NODE_TYPES.BlockStatement || parent.type === AST_NODE_TYPES.Program;
}

/** Moving a declaration out of its block could clash with a name around the `if`. */
function declaresNames(statement: TSESTree.Statement): boolean {
  if (statement.type !== AST_NODE_TYPES.BlockStatement) return false;
  return statement.body.some(({ type }) => type.endsWith("Declaration"));
}

function unwrap(text: string, { type }: TSESTree.Statement): string {
  return type === AST_NODE_TYPES.BlockStatement ? text.slice(1, -1).trim() : text;
}

export const noElseAfterGuard = createRule<[], MessageIds>({
  name: "no-else-after-guard",
  meta: {
    type: "suggestion",
    docs: {
      category: "modular-code",
      description: "Disallow `else` after an `if` block that ends in `return`, `throw`, `continue` or `break`.",
    },
    fixable: "code",
    messages: {
      noElseAfterGuard: "The `if` block ends in `{{exit}}`, so the `else` isn't needed. Move its body after the `if`.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      IfStatement(node) {
        const { consequent, alternate } = node;
        const exit = getExit(consequent);
        if (alternate === null || exit === undefined) return;
        const { sourceCode } = context;
        const comments = [
          ...sourceCode.getCommentsAfter(consequent),
          ...sourceCode.getCommentsBefore(alternate),
          ...sourceCode.getCommentsInside(alternate),
        ];
        const canUnwrap = comments.length === 0 && isInBlock(node) && !declaresNames(alternate);
        context.report({
          node: alternate,
          messageId: "noElseAfterGuard",
          data: { exit },
          fix: canUnwrap
            ? (fixer) =>
                fixer.replaceTextRange(
                  [consequent.range[1], alternate.range[1]],
                  ` ${unwrap(sourceCode.getText(alternate), alternate)}`,
                )
            : null,
        });
      },
    };
  },
});
