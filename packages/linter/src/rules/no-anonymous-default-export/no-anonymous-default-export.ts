import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";

export type NoAnonymousDefaultExportOptions = {
  /** @default false */
  allowArray?: boolean;
  /** @default false */
  allowArrowFunction?: boolean;
  /** @default false */
  allowAnonymousClass?: boolean;
  /** @default false */
  allowAnonymousFunction?: boolean;
  /**
   * Allows `export default defineConfig(...)`.
   * @default true
   */
  allowCallExpression?: boolean;
  /**
   * Covers template literals too.
   * @default false
   */
  allowLiteral?: boolean;
  /** @default false */
  allowNew?: boolean;
  /** @default false */
  allowObject?: boolean;
};

type Options = [NoAnonymousDefaultExportOptions];
type MessageIds = "array" | "arrowFunction" | "callExpression" | "anonymousClass" | "anonymousFunction" | "literal" | "object" | "instance";
type Option = keyof NoAnonymousDefaultExportOptions;

const DEFAULT_OPTIONS: Required<NoAnonymousDefaultExportOptions> = {
  allowArray: false,
  allowArrowFunction: false,
  allowAnonymousClass: false,
  allowAnonymousFunction: false,
  allowCallExpression: true,
  allowLiteral: false,
  allowNew: false,
  allowObject: false,
};

function anonymousKind(declaration: TSESTree.ExportDefaultDeclaration["declaration"]): [Option, MessageIds] | null {
  switch (declaration.type) {
    case AST_NODE_TYPES.ArrayExpression:
      return ["allowArray", "array"];
    case AST_NODE_TYPES.ArrowFunctionExpression:
      return ["allowArrowFunction", "arrowFunction"];
    case AST_NODE_TYPES.CallExpression:
      return ["allowCallExpression", "callExpression"];
    case AST_NODE_TYPES.ClassDeclaration:
      return declaration.id === null ? ["allowAnonymousClass", "anonymousClass"] : null;
    case AST_NODE_TYPES.FunctionDeclaration:
      return declaration.id === null ? ["allowAnonymousFunction", "anonymousFunction"] : null;
    case AST_NODE_TYPES.Literal:
    case AST_NODE_TYPES.TemplateLiteral:
      return ["allowLiteral", "literal"];
    case AST_NODE_TYPES.ObjectExpression:
      return ["allowObject", "object"];
    case AST_NODE_TYPES.NewExpression:
      return ["allowNew", "instance"];
    default:
      return null;
  }
}

export const noAnonymousDefaultExport = createRule<Options, MessageIds>({
  name: "no-anonymous-default-export",
  meta: {
    type: "suggestion",
    docs: {
      category: "structure",
      description: "Disallow anonymous values as default exports.",
    },
    messages: {
      array: "Assign array to a variable before exporting as module default",
      arrowFunction: "Assign arrow function to a variable before exporting as module default",
      callExpression: "Assign call result to a variable before exporting as module default",
      anonymousClass: "Unexpected default export of anonymous class",
      anonymousFunction: "Unexpected default export of anonymous function",
      literal: "Assign literal to a variable before exporting as module default",
      object: "Assign object to a variable before exporting as module default",
      instance: "Assign instance to a variable before exporting as module default",
    },
    schema: [
      {
        type: "object",
        properties: Object.fromEntries(Object.keys(DEFAULT_OPTIONS).map((option) => [option, { type: "boolean" }])),
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ ...options }]) {
    const allowed = { ...DEFAULT_OPTIONS, ...options };
    return {
      ExportDefaultDeclaration(node) {
        const kind = anonymousKind(node.declaration);
        if (kind === null || allowed[kind[0]]) return;
        context.report({ node, messageId: kind[1] });
      },
    };
  },
});
