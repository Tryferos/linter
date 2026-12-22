import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { Scope } from "@typescript-eslint/utils/ts-eslint";
import { createRule } from "../../utils/create-rule.ts";
import { getMemberName } from "../../utils/static-name.ts";

const COMPARISON_OPERATORS = new Set(["===", "!==", "==", "!=", "<", ">", "<=", ">=", "in", "instanceof"]);
const EQUALITY_OPERATORS = new Set(["===", "!==", "==", "!="]);

type MessageIds = "nameCondition";

function isEmptyValue(node: TSESTree.Node): boolean {
  if (node.type === AST_NODE_TYPES.Identifier) return node.name === "undefined";
  return node.type === AST_NODE_TYPES.Literal && node.value === null;
}

function isLength(node: TSESTree.Node): boolean {
  return node.type === AST_NODE_TYPES.MemberExpression && getMemberName(node) === "length";
}

function isZero(node: TSESTree.Node): boolean {
  return node.type === AST_NODE_TYPES.Literal && node.value === 0;
}

function isGuard({ operator, left, right }: TSESTree.BinaryExpression): boolean {
  if (!EQUALITY_OPERATORS.has(operator)) return false;
  if (isEmptyValue(left) || isEmptyValue(right)) return true;
  return (isLength(left) && isZero(right)) || (isZero(left) && isLength(right));
}

function findInlineComparison(node: TSESTree.Expression): TSESTree.BinaryExpression | null {
  if (node.type === AST_NODE_TYPES.LogicalExpression) {
    return findInlineComparison(node.left) ?? findInlineComparison(node.right);
  }
  if (node.type === AST_NODE_TYPES.UnaryExpression) return findInlineComparison(node.argument);
  if (node.type !== AST_NODE_TYPES.BinaryExpression || !COMPARISON_OPERATORS.has(node.operator)) return null;
  return isGuard(node) ? null : node;
}

export const namedConditions = createRule<[], MessageIds>({
  name: "named-conditions",
  meta: {
    type: "suggestion",
    docs: {
      category: "named-values",
      description: "Require comparisons in an `if` to be named first, except `null`, `undefined` and empty-length guards.",
    },
    messages: {
      nameCondition: "Name this condition before the `if`, like `const isDraft = trip.status === statuses.draft`.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      IfStatement(node) {
        const comparison = findInlineComparison(node.test);
        if (comparison !== null) context.report({ node: comparison, messageId: "nameCondition" });
      },
    };
  },
});
