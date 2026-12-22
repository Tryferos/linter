import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";

export type Casing = "camelCase" | "PascalCase" | "UPPER_CASE" | "snake_case";

const VALUE_CASINGS: Casing[] = ["camelCase", "PascalCase"];
const CONSTANT_CASINGS: Casing[] = [...VALUE_CASINGS, "UPPER_CASE"];
const TYPE_CASINGS: Casing[] = ["PascalCase"];

export type IdentifierCasingOptions = {
  /**
   * `const` declared at the top of a module, like `const MAX_RETRIES = 3`.
   * @default ["camelCase", "PascalCase", "UPPER_CASE"]
   */
  globalConstant?: Casing[];
  /**
   * `const` declared inside a function or block.
   * @default ["camelCase", "PascalCase"]
   */
  localConstant?: Casing[];
  /**
   * `let` and `var`.
   * @default ["camelCase", "PascalCase"]
   */
  variable?: Casing[];
  /**
   * Function declarations and expressions, and variables holding one.
   * @default ["camelCase", "PascalCase"]
   */
  function?: Casing[];
  /**
   * Variables holding an object literal, like `const Duration = { Fast: 150 } as const`.
   * @default ["camelCase", "PascalCase", "UPPER_CASE"]
   */
  object?: Casing[];
  /** @default ["PascalCase"] */
  class?: Casing[];
  /** @default ["PascalCase"] */
  interface?: Casing[];
  /** @default ["PascalCase"] */
  typeAlias?: Casing[];
  /** @default ["PascalCase"] */
  enum?: Casing[];
  /** @default ["PascalCase"] */
  typeParameter?: Casing[];
};

type Kind = keyof IdentifierCasingOptions;
type Options = [IdentifierCasingOptions];
type MessageIds = "casing";

const DEFAULT_CASINGS: Required<IdentifierCasingOptions> = {
  globalConstant: CONSTANT_CASINGS,
  localConstant: VALUE_CASINGS,
  variable: VALUE_CASINGS,
  function: VALUE_CASINGS,
  object: CONSTANT_CASINGS,
  class: TYPE_CASINGS,
  interface: TYPE_CASINGS,
  typeAlias: TYPE_CASINGS,
  enum: TYPE_CASINGS,
  typeParameter: TYPE_CASINGS,
};

const KIND_LABELS: Record<Kind, string> = {
  globalConstant: "global constant",
  localConstant: "local constant",
  variable: "variable",
  function: "function",
  object: "object",
  class: "class",
  interface: "interface",
  typeAlias: "type",
  enum: "enum",
  typeParameter: "type parameter",
};

const CASING_CHECKS: Record<Casing, (name: string) => boolean> = {
  camelCase: (name) => !name.includes("_") && name.startsWith(name.charAt(0).toLowerCase()),
  PascalCase: (name) => !name.includes("_") && name.startsWith(name.charAt(0).toUpperCase()),
  UPPER_CASE: (name) => name === name.toUpperCase(),
  snake_case: (name) => name === name.toLowerCase(),
};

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

function unwrapTypeExpressions(node: TSESTree.Expression | null): TSESTree.Expression | null {
  if (node?.type === AST_NODE_TYPES.TSAsExpression || node?.type === AST_NODE_TYPES.TSSatisfiesExpression) {
    return unwrapTypeExpressions(node.expression);
  }
  return node;
}

function isModuleLevel(declaration: TSESTree.VariableDeclaration): boolean {
  const { parent } = declaration;
  if (parent.type === AST_NODE_TYPES.ExportNamedDeclaration) return parent.parent.type === AST_NODE_TYPES.Program;
  return parent.type === AST_NODE_TYPES.Program;
}

function valueKind(declarator: TSESTree.VariableDeclarator): Kind {
  const init = declarator.id.type === AST_NODE_TYPES.Identifier ? unwrapTypeExpressions(declarator.init) : null;
  if (init?.type === AST_NODE_TYPES.ArrowFunctionExpression || init?.type === AST_NODE_TYPES.FunctionExpression) {
    return "function";
  }
  if (init?.type === AST_NODE_TYPES.ObjectExpression) return "object";
  const declaration = declarator.parent;
  if (declaration.kind === "let" || declaration.kind === "var") return "variable";
  return isModuleLevel(declaration) ? "globalConstant" : "localConstant";
}

const casingsSchema = {
  type: "array",
  items: { type: "string", enum: Object.keys(CASING_CHECKS) },
  minItems: 1,
  uniqueItems: true,
} as const;

export const identifierCasing = createRule<Options, MessageIds>({
  name: "identifier-casing",
  meta: {
    type: "suggestion",
    docs: {
      category: "naming",
      description: "Require a chosen casing for each kind of declared name.",
    },
    messages: {
      casing: "Name the {{kind}} `{{name}}` in {{casings}}.",
    },
    schema: [
      {
        type: "object",
        properties: Object.fromEntries(Object.keys(DEFAULT_CASINGS).map((kind) => [kind, casingsSchema])),
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ ...options }]) {
    const casingsByKind = { ...DEFAULT_CASINGS, ...options };

    function check(kind: Kind, identifier: TSESTree.Identifier | null): void {
      if (identifier === null) return;
      const casings = casingsByKind[kind];
      if (casings.some((casing) => CASING_CHECKS[casing](identifier.name))) return;
      context.report({
        node: identifier,
        messageId: "casing",
        data: { kind: KIND_LABELS[kind], name: identifier.name, casings: casings.join(" or ") },
      });
    }

    return {
      VariableDeclarator(node) {
        const kind = valueKind(node);
        for (const identifier of getBoundIdentifiers(node.id)) check(kind, identifier);
      },
      FunctionDeclaration(node) {
        check("function", node.id);
      },
      FunctionExpression(node) {
        check("function", node.id);
      },
      TSDeclareFunction(node) {
        check("function", node.id);
      },
      ClassDeclaration(node) {
        check("class", node.id);
      },
      ClassExpression(node) {
        check("class", node.id);
      },
      TSInterfaceDeclaration(node) {
        check("interface", node.id);
      },
      TSTypeAliasDeclaration(node) {
        check("typeAlias", node.id);
      },
      TSEnumDeclaration(node) {
        check("enum", node.id);
      },
      TSTypeParameter(node) {
        check("typeParameter", node.name);
      },
    };
  },
});
