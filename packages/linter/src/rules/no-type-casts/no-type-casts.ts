import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";

export type NoTypeCastsOptions = {
  /**
   * Allow `as const`.
   * @default true
   */
  allowConst?: boolean;
};

type Options = [NoTypeCastsOptions];
type MessageIds = "noTypeCast";

function isConstAssertion(typeAnnotation: TSESTree.TypeNode): boolean {
  return (
    typeAnnotation.type === AST_NODE_TYPES.TSTypeReference &&
    typeAnnotation.typeName.type === AST_NODE_TYPES.Identifier &&
    typeAnnotation.typeName.name === "const"
  );
}

export const noTypeCasts = createRule<Options, MessageIds>({
  name: "no-type-casts",
  meta: {
    type: "suggestion",
    docs: {
      category: "types",
      description: "Disallow type assertions (`x as T`, `<T>x`); narrow with type guards or `satisfies` instead.",
    },
    messages: {
      noTypeCast: "Don't cast types. Narrow with a type guard, validate with a schema, or use `satisfies`.",
    },
    schema: [
      {
        type: "object",
        properties: { allowConst: { type: "boolean" } },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ allowConst: true }],
  create(context, [{ allowConst = true }]) {
    function check(node: TSESTree.TSAsExpression | TSESTree.TSTypeAssertion): void {
      if (allowConst && isConstAssertion(node.typeAnnotation)) return;
      context.report({ node, messageId: "noTypeCast" });
    }
    return { TSAsExpression: check, TSTypeAssertion: check };
  },
});
