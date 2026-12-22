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
  if (node.type === AST_NODE_TYPES.ArrayExpression) return node.elements.length === 0;
  if (node.type === AST_NODE_TYPES.ObjectExpression) return node.properties.length === 0;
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

/** The function that gets the value when the promise resolves, in the same call or in the `.then` before it. */
function getFulfilledHandler({ callee, arguments: args }: TSESTree.CallExpression): TSESTree.Node | undefined {
  if (callee.type !== AST_NODE_TYPES.MemberExpression) return undefined;
  if (getMemberName(callee) === "then") return args[0];
  return callee.object.type === AST_NODE_TYPES.CallExpression ? getFulfilledHandler(callee.object) : undefined;
}

function returnsLiteral(handler: TSESTree.Node | undefined, value: boolean): boolean {
  if (handler?.type !== AST_NODE_TYPES.ArrowFunctionExpression) return false;
  return handler.body.type === AST_NODE_TYPES.Literal && handler.body.value === value;
}

/** `load().then(() => true, () => false)` asks whether the promise rejects, so both are the answer. */
function answersWhetherItRejects(node: TSESTree.CallExpression, handler: TSESTree.Node | undefined): boolean {
  const fulfilled = getFulfilledHandler(node);
  return [true, false].some((answer) => returnsLiteral(fulfilled, answer) && returnsLiteral(handler, !answer));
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
        if (!isSilent(handler, context.sourceCode.getScope(node)) || answersWhetherItRejects(node, handler)) return;
        context.report({ node: callee.property, messageId: "silentCatch" });
      },
    };
  },
});
