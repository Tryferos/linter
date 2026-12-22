import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { Scope } from "@typescript-eslint/utils/ts-eslint";
import { createRule } from "../../utils/create-rule.ts";
import { isFunction } from "../../utils/functions.ts";
import { findVariable } from "../../utils/scopes.ts";
import { getMemberName } from "../../utils/static-name.ts";
import { getStaticPath } from "../../utils/static-path.ts";

type MessageIds = "silentCatch";

const NOOP = /(?:^|\.)noop$/i;

function isNothing(node: TSESTree.Node): boolean {
  if (node.type === AST_NODE_TYPES.Literal) return true;
  if (node.type === AST_NODE_TYPES.Identifier) return node.name === "undefined";
  return node.type === AST_NODE_TYPES.UnaryExpression && node.operator === "void" && isNothing(node.argument);
}

function doesNothing(statement: TSESTree.Statement): boolean {
  if (statement.type !== AST_NODE_TYPES.ReturnStatement) return statement.type === AST_NODE_TYPES.EmptyStatement;
  return statement.argument === null || isNothing(statement.argument);
}

function isSilentFunction(node: TSESTree.Node | null | undefined): boolean {
  if (!isFunction(node)) return false;
  return node.body.type === AST_NODE_TYPES.BlockStatement ? node.body.body.every(doesNothing) : isNothing(node.body);
}

/** A handler written in place, or passed by the name of a function that is declared in the file or called `noop`. */
function isSilent(handler: TSESTree.CallExpressionArgument | undefined, scope: Scope.Scope): boolean {
  if (handler === undefined) return false;
  const path = getStaticPath(handler);
  if (NOOP.test(path)) return true;
  if (handler.type !== AST_NODE_TYPES.Identifier) return isSilentFunction(handler);
  const [definition] = findVariable(scope, handler.name)?.defs ?? [];
  if (definition?.node.type === AST_NODE_TYPES.VariableDeclarator) return isSilentFunction(definition.node.init);
  return isSilentFunction(definition?.node);
}

/** The function a promise method passes the error to. */
function getRejectionHandler(method: string | null, args: TSESTree.CallExpressionArgument[]) {
  if (method === "catch") return args[0];
  return method === "then" ? args[1] : undefined;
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
      description: "Disallow promise handlers that drop the error, like `.catch(() => undefined)`.",
    },
    messages: {
      silentCatch:
        "This handler drops the error, so a failure leaves no trace. Handle it, log it, or let it reach the caller.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      CallExpression(node) {
        const { callee } = node;
        if (callee.type !== AST_NODE_TYPES.MemberExpression) return;
        const handler = getRejectionHandler(getMemberName(callee), node.arguments);
        if (!isDiscarded(node) || !isSilent(handler, context.sourceCode.getScope(node))) return;
        context.report({ node: callee.property, messageId: "silentCatch" });
      },
    };
  },
});
