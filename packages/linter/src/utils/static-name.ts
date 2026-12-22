import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

export function isIdentifier(node: TSESTree.Node | null | undefined): node is TSESTree.Identifier {
  return node?.type === AST_NODE_TYPES.Identifier;
}

function getStaticName(key: TSESTree.Node, computed: boolean): string | null {
  if (!computed && isIdentifier(key)) return key.name;
  if (key.type === AST_NODE_TYPES.Literal && typeof key.value === "string") return key.value;
  return null;
}

export function getPropertyKeyName(property: TSESTree.Property): string | null {
  return getStaticName(property.key, property.computed);
}

export function getMemberName(member: TSESTree.MemberExpression): string | null {
  return getStaticName(member.property, member.computed);
}
