import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { getMemberName } from "./static-name.ts";

const UNRESOLVED = "?";

export function getStaticPath(node: TSESTree.Node): string {
  if (node.type === AST_NODE_TYPES.Identifier) return node.name;
  if (node.type === AST_NODE_TYPES.MetaProperty) return `${node.meta.name}.${node.property.name}`;
  if (node.type !== AST_NODE_TYPES.MemberExpression) return UNRESOLVED;
  return `${getStaticPath(node.object)}.${getMemberName(node) ?? UNRESOLVED}`;
}
