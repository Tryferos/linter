import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";

type Options = [];
type MessageIds = "valueCasing" | "typeCasing";

function hasUnderscore(name: string): boolean {
  return name.includes("_");
}

function isPascalCase(name: string): boolean {
  return name.startsWith(name.charAt(0).toUpperCase()) && !hasUnderscore(name);
}

function getBoundIdentifiers(pattern: TSESTree.Node | null): TSESTree.Identifier[] {
  switch (pattern?.type) {
    case AST_NODE_TYPES.Identifier:
      return [pattern];
    case AST_NODE_TYPES.ObjectPattern:
      return pattern.properties.flatMap(getBoundIdentifiers);
    case AST_NODE_TYPES.Property:
      return getBoundIdentifiers(pattern.value);
    case AST_NODE_TYPES.ArrayPattern:
      return pattern.elements.flatMap(getBoundIdentifiers);
    case AST_NODE_TYPES.AssignmentPattern:
      return getBoundIdentifiers(pattern.left);
    case AST_NODE_TYPES.RestElement:
      return getBoundIdentifiers(pattern.argument);
    default:
      return [];
  }
}

export const identifierCasing = createRule<Options, MessageIds>({
  name: "identifier-casing",
  meta: {
    type: "suggestion",
    docs: {
      category: "naming",
      description: "Require camelCase or PascalCase for values and functions, and PascalCase for types.",
    },
    messages: {
      valueCasing: "Name `{{name}}` in camelCase or PascalCase, without underscores.",
      typeCasing: "Name the type `{{name}}` in PascalCase.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    function checkValue(identifier: TSESTree.Identifier | null): void {
      if (identifier === null || !hasUnderscore(identifier.name)) return;
      context.report({ node: identifier, messageId: "valueCasing", data: { name: identifier.name } });
    }

    function checkType(identifier: TSESTree.Identifier | null): void {
      if (identifier === null || isPascalCase(identifier.name)) return;
      context.report({ node: identifier, messageId: "typeCasing", data: { name: identifier.name } });
    }

    return {
      VariableDeclarator(node) {
        getBoundIdentifiers(node.id).forEach(checkValue);
      },
      FunctionDeclaration(node) {
        checkValue(node.id);
      },
      FunctionExpression(node) {
        checkValue(node.id);
      },
      TSDeclareFunction(node) {
        checkValue(node.id);
      },
      ClassDeclaration(node) {
        checkType(node.id);
      },
      ClassExpression(node) {
        checkType(node.id);
      },
      TSInterfaceDeclaration(node) {
        checkType(node.id);
      },
      TSTypeAliasDeclaration(node) {
        checkType(node.id);
      },
      TSEnumDeclaration(node) {
        checkType(node.id);
      },
      TSTypeParameter(node) {
        checkType(node.name);
      },
    };
  },
});
