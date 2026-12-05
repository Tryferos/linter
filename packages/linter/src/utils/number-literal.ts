import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";

export function getNumberLiteral(node: TSESTree.Node): number | null {
  if (node.type !== AST_NODE_TYPES.Literal || typeof node.value !== "number") return null;
  return node.value;
}

export function isInteger(value: unknown): value is number {
  return Number.isInteger(value);
}
