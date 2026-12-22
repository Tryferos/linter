import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";
import { getStaticPath } from "../../utils/static-path.ts";

const REDUCE_METHODS = /\.reduce(?:Right)?$/;
const LOOPS = new Set<string>([
  AST_NODE_TYPES.ForStatement,
  AST_NODE_TYPES.ForInStatement,
  AST_NODE_TYPES.ForOfStatement,
  AST_NODE_TYPES.WhileStatement,
  AST_NODE_TYPES.DoWhileStatement,
]);

type FunctionNode = TSESTree.ArrowFunctionExpression | TSESTree.FunctionExpression | TSESTree.FunctionDeclaration;
type MessageIds = "noAccumulatingSpread";

function isFunction(node: TSESTree.Node): node is FunctionNode {
  return (
    node.type === AST_NODE_TYPES.ArrowFunctionExpression ||
    node.type === AST_NODE_TYPES.FunctionExpression ||
    node.type === AST_NODE_TYPES.FunctionDeclaration
  );
}

function closestAncestor<Found extends TSESTree.Node>(
  node: TSESTree.Node,
  matches: (ancestor: TSESTree.Node) => ancestor is Found,
): Found | undefined {
  let ancestor = node.parent;
  while (ancestor && !matches(ancestor)) ancestor = ancestor.parent;
  return ancestor ?? undefined;
}

function isLoopOrFunction(node: TSESTree.Node): node is TSESTree.Node {
  return LOOPS.has(node.type) || isFunction(node);
}

function isReduceAccumulator(spread: TSESTree.SpreadElement, name: string): boolean {
  const callback = closestAncestor(spread, isFunction);
  if (callback === undefined) return false;
  const call = callback.parent;
  if (call.type !== AST_NODE_TYPES.CallExpression || call.arguments[0] !== callback) return false;
  const [accumulator] = callback.params;
  return (
    REDUCE_METHODS.test(getStaticPath(call.callee)) &&
    accumulator?.type === AST_NODE_TYPES.Identifier &&
    accumulator.name === name
  );
}

function isInLoop(node: TSESTree.Node): boolean {
  const scope = closestAncestor(node, isLoopOrFunction);
  return scope !== undefined && LOOPS.has(scope.type);
}

function spreadsOf(
  expression: TSESTree.ArrayExpression | TSESTree.ObjectExpression,
  name: string,
): TSESTree.SpreadElement[] {
  const elements = expression.type === AST_NODE_TYPES.ArrayExpression ? expression.elements : expression.properties;
  return elements.filter(
    (element): element is TSESTree.SpreadElement =>
      element?.type === AST_NODE_TYPES.SpreadElement &&
      element.argument.type === AST_NODE_TYPES.Identifier &&
      element.argument.name === name,
  );
}

export const noAccumulatingSpread = createRule<[], MessageIds>({
  name: "no-accumulating-spread",
  meta: {
    type: "suggestion",
    docs: {
      category: "modern-syntax",
      description: "Disallow spreading an accumulator into a new object or array on every iteration.",
    },
    messages: {
      noAccumulatingSpread:
        "Spreading `{{name}}` copies all of it on every iteration, so the loop takes quadratic time. Build the result with `map` and `Object.fromEntries`, or fill a local `Map` or array in a `for` loop.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      SpreadElement(node) {
        if (node.argument.type !== AST_NODE_TYPES.Identifier) return;
        const { name } = node.argument;
        if (!isReduceAccumulator(node, name)) return;
        context.report({ node, messageId: "noAccumulatingSpread", data: { name } });
      },
      AssignmentExpression({ left, right }) {
        if (left.type !== AST_NODE_TYPES.Identifier || !isInLoop(left)) return;
        if (right.type !== AST_NODE_TYPES.ArrayExpression && right.type !== AST_NODE_TYPES.ObjectExpression) return;
        for (const spread of spreadsOf(right, left.name)) {
          context.report({ node: spread, messageId: "noAccumulatingSpread", data: { name: left.name } });
        }
      },
    };
  },
});
