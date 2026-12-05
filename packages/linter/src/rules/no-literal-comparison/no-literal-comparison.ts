import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";

const DEFAULT_IGNORE = [""];
const EQUALITY_OPERATORS = new Set(["===", "!==", "==", "!="]);

export type NoLiteralComparisonOptions = {
  /**
   * Strings allowed in comparisons without a name.
   * @default [""]
   */
  ignore?: string[];
};

type Options = [NoLiteralComparisonOptions];
type MessageIds = "nameValue";

function getStringValue(node: TSESTree.Node): string | null {
  if (node.type === AST_NODE_TYPES.Literal && typeof node.value === "string") return node.value;
  if (node.type === AST_NODE_TYPES.TemplateLiteral && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked ?? null;
  }
  return null;
}

function isTypeofCheck(node: TSESTree.Node): boolean {
  return node.type === AST_NODE_TYPES.UnaryExpression && node.operator === "typeof";
}

export const noLiteralComparison = createRule<Options, MessageIds>({
  name: "no-literal-comparison",
  meta: {
    type: "suggestion",
    docs: {
      category: "named-values",
      description: "Disallow comparing against string literals; compare against a named value.",
    },
    messages: {
      nameValue:
        'Compare against a named value instead of "{{value}}", like `status === statuses.draft`, and name the condition: `const isDraft = …`.',
    },
    schema: [
      {
        type: "object",
        properties: { ignore: { type: "array", items: { type: "string" }, uniqueItems: true } },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ ignore: DEFAULT_IGNORE }],
  create(context, [{ ignore = DEFAULT_IGNORE }]) {
    function check(literal: TSESTree.Node, other: TSESTree.Node): void {
      const value = getStringValue(literal);
      if (value === null || ignore.includes(value) || isTypeofCheck(other)) return;
      context.report({ node: literal, messageId: "nameValue", data: { value } });
    }

    return {
      BinaryExpression(node) {
        if (!EQUALITY_OPERATORS.has(node.operator)) return;
        check(node.left, node.right);
        check(node.right, node.left);
      },
    };
  },
});
