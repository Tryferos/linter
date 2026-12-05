import type { TSESTree } from "@typescript-eslint/utils";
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
  defaultOptions: [{}],
  create(context, [{ allowConst = true }]) {
    function check(node: TSESTree.TSAsExpression | TSESTree.TSTypeAssertion): void {
      if (allowConst && context.sourceCode.getText(node.typeAnnotation) === "const") return;
      context.report({ node, messageId: "noTypeCast" });
    }
    return { TSAsExpression: check, TSTypeAssertion: check };
  },
});
