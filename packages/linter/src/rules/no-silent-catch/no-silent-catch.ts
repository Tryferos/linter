import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { Scope } from "@typescript-eslint/utils/ts-eslint";
import { createRule } from "../../utils/create-rule.ts";
import { getMemberName } from "../../utils/static-name.ts";

type MessageIds = "silentCatch";

function isNothing(node: TSESTree.Node): boolean {
  if (node.type === AST_NODE_TYPES.Literal) return true;
  if (node.type === AST_NODE_TYPES.Identifier) return node.name === "undefined";
  return node.type === AST_NODE_TYPES.UnaryExpression && node.operator === "void" && isNothing(node.argument);
}

function isSilent(handler: TSESTree.CallExpressionArgument | undefined): boolean {
  if (handler?.type !== AST_NODE_TYPES.ArrowFunctionExpression && handler?.type !== AST_NODE_TYPES.FunctionExpression) {
    return false;
  }
  const { body } = handler;
  return body.type === AST_NODE_TYPES.BlockStatement ? body.body.length === 0 : isNothing(body);
}

function isDiscarded({ parent }: TSESTree.CallExpression): boolean {
  if (parent.type === AST_NODE_TYPES.UnaryExpression) return parent.operator === "void";
  const statement = parent.type === AST_NODE_TYPES.AwaitExpression ? parent.parent : parent;
  return statement.type === AST_NODE_TYPES.ExpressionStatement;
}

export const noSilentCatch = createRule<[], MessageIds>({
  name: "no-silent-catch",
  meta: {
    type: "problem",
    docs: {
      category: "explicit-behavior",
      description: "Disallow `.catch` handlers that drop the error, like `.catch(() => undefined)`.",
    },
    messages: {
      silentCatch:
        "This `.catch` drops the error, so a failure leaves no trace. Handle it, log it, or let it reach the caller.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      CallExpression(node) {
        const { callee } = node;
        if (callee.type !== AST_NODE_TYPES.MemberExpression || getMemberName(callee) !== "catch") return;
        const [handler] = node.arguments;
        if (!isSilent(handler) || !isDiscarded(node)) return;
        context.report({ node: callee.property, messageId: "silentCatch" });
      },
    };
  },
});
