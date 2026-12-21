import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";

const ICON_NAME = /^Icon[A-Z0-9]|Icon$/;

export const componentNamesSchema = {
  type: "array",
  items: { type: "string", minLength: 1 },
  uniqueItems: true,
} as const;

export function getJsxName(name: TSESTree.JSXTagNameExpression): string {
  if (name.type === AST_NODE_TYPES.JSXIdentifier) return name.name;
  if (name.type === AST_NODE_TYPES.JSXNamespacedName) return `${name.namespace.name}:${name.name.name}`;
  return `${getJsxName(name.object)}.${name.property.name}`;
}

export function isIconName(name: string): boolean {
  return ICON_NAME.test(name);
}

export function getJsxAttributeValue(element: TSESTree.JSXElement, name: string): TSESTree.JSXAttribute["value"] {
  const attribute = element.openingElement.attributes.find(
    (candidate): candidate is TSESTree.JSXAttribute =>
      candidate.type === AST_NODE_TYPES.JSXAttribute && candidate.name.name === name,
  );
  return attribute?.value ?? null;
}
