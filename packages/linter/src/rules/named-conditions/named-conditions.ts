import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { Scope } from "@typescript-eslint/utils/ts-eslint";
import { createRule } from "../../utils/create-rule.ts";
import { findVariable } from "../../utils/scopes.ts";
import { getMemberName } from "../../utils/static-name.ts";

/** `in` and `instanceof` are left out: they narrow the type, which a named condition loses for most operands. */
const COMPARISON_OPERATORS = new Set(["===", "!==", "==", "!=", "<", ">", "<=", ">="]);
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

function isReassigned({ references }: Scope.Variable): boolean {
  return references.some((reference) => reference.isWrite() && reference.init !== true);
}

function isTypeof(node: TSESTree.Node): boolean {
  return node.type === AST_NODE_TYPES.UnaryExpression && node.operator === "typeof";
}

/**
 * Whether comparing `node` can narrow something TypeScript only narrows inside the `if` itself: `shape.parent` through
 * `shape.parent.kind`, or a variable that is assigned again. `trip.status` narrows `trip`, which a named condition
 * still does.
 */
function narrowsOnlyInline(node: TSESTree.Node, scope: Scope.Scope): boolean {
  if (node.type !== AST_NODE_TYPES.MemberExpression) return false;
  if (node.object.type === AST_NODE_TYPES.MemberExpression) return true;
  if (node.object.type !== AST_NODE_TYPES.Identifier) return false;
  const variable = findVariable(scope, node.object.name);
  return variable !== undefined && isReassigned(variable);
}

function isNarrowing({ operator, left, right }: TSESTree.BinaryExpression, scope: Scope.Scope): boolean {
  if (!EQUALITY_OPERATORS.has(operator)) return false;
  return [left, right].some((side) => isTypeof(side) || narrowsOnlyInline(side, scope));
}

function findInlineComparison(node: TSESTree.Expression, scope: Scope.Scope): TSESTree.BinaryExpression | null {
  if (node.type === AST_NODE_TYPES.LogicalExpression) {
    return findInlineComparison(node.left, scope) ?? findInlineComparison(node.right, scope);
  }
  if (node.type === AST_NODE_TYPES.UnaryExpression) return findInlineComparison(node.argument, scope);
  if (node.type !== AST_NODE_TYPES.BinaryExpression || !COMPARISON_OPERATORS.has(node.operator)) return null;
  return isGuard(node) || isNarrowing(node, scope) ? null : node;
}

export const namedConditions = createRule<[], MessageIds>({
  name: "named-conditions",
  meta: {
    type: "suggestion",
    docs: {
      category: "named-values",
      description: "Require comparisons in an `if` to be named first, except type checks and `null`, `undefined` and empty-length guards.",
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
        const comparison = findInlineComparison(node.test, context.sourceCode.getScope(node));
        if (comparison !== null) context.report({ node: comparison, messageId: "nameCondition" });
      },
    };
  },
});
