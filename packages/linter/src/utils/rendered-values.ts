import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

/** What a JSX child or a returned expression may render: the values behind its braces, conditions, `&&` and `??`. */
export function getRenderedValues(node: TSESTree.Node): TSESTree.Node[] {
  if (node.type === AST_NODE_TYPES.JSXExpressionContainer) return getRenderedValues(node.expression);
  if (node.type === AST_NODE_TYPES.LogicalExpression) return [node.left, node.right].flatMap(getRenderedValues);
  if (node.type === AST_NODE_TYPES.ConditionalExpression) {
    return [node.consequent, node.alternate].flatMap(getRenderedValues);
  }
  return [node];
}
