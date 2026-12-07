import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";

export type CognitiveComplexityOptions = {
  /**
   * Highest cognitive complexity a function may have.
   * @default 10
   */
  max?: number;
};

type Options = [CognitiveComplexityOptions];
type MessageIds = "tooComplex";
type Scope = { complexity: number; outer: Scope | null };
type BodyNode =
  | TSESTree.ForStatement
  | TSESTree.ForInStatement
  | TSESTree.ForOfStatement
  | TSESTree.WhileStatement
  | TSESTree.DoWhileStatement
  | TSESTree.CatchClause;
type FunctionNode =
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression
  | TSESTree.ArrowFunctionExpression;

const DEFAULT_MAX = 10;
const FUNCTION_TYPES = new Set<string>([
  AST_NODE_TYPES.FunctionDeclaration,
  AST_NODE_TYPES.FunctionExpression,
  AST_NODE_TYPES.ArrowFunctionExpression,
]);

function flattenLogical(node: TSESTree.Expression): TSESTree.LogicalExpression[] {
  if (node.type !== AST_NODE_TYPES.LogicalExpression) return [];
  return [...flattenLogical(node.left), node, ...flattenLogical(node.right)];
}

function isJsxShortCircuit(root: TSESTree.LogicalExpression, chain: TSESTree.LogicalExpression[]): boolean {
  return (
    root.parent.type === AST_NODE_TYPES.JSXExpressionContainer &&
    chain.every(({ operator, left, right }) => {
      const operands = [left, right];
      return operator === root.operator && operands.every(({ type }) => type !== AST_NODE_TYPES.ConditionalExpression);
    })
  );
}

function getReportNode(node: FunctionNode): TSESTree.Node {
  if (node.id) return node.id;
  const { parent } = node;
  const isMethod = parent.type === AST_NODE_TYPES.Property || parent.type === AST_NODE_TYPES.MethodDefinition;
  return isMethod ? parent.key : node;
}

export const cognitiveComplexity = createRule<Options, MessageIds>({
  name: "cognitive-complexity",
  meta: {
    type: "suggestion",
    docs: {
      category: "modular-code",
      description:
        "Limit the cognitive complexity of each function. A `switch` counts as 1, and its cases add no nesting.",
    },
    messages: {
      tooComplex:
        "This function has a cognitive complexity of {{complexity}}, above the {{max}} allowed. Move parts of it into smaller functions.",
    },
    schema: [
      {
        type: "object",
        properties: { max: { type: "integer", minimum: 0 } },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ max = DEFAULT_MAX }]) {
    // Stryker disable next-line ObjectLiteral: this scope holds top-level code, whose complexity is never reported.
    let scope: Scope = { complexity: 0, outer: null };
    const counted = new Set<TSESTree.LogicalExpression>();
    const branches = new Set<TSESTree.Node>();

    /** Control flow around the node inside its function. A `switch` adds none, so its cases stay at its level. */
    function getNesting(node: TSESTree.Node): number {
      let nesting = 0;
      let child = node;
      while (child.parent && !FUNCTION_TYPES.has(child.parent.type)) {
        if (branches.has(child)) nesting++;
        child = child.parent;
      }
      return nesting;
    }

    function add(points: number): void {
      scope.complexity += points;
    }

    function addStructural(node: TSESTree.Node): void {
      add(getNesting(node) + 1);
    }

    function addWithBody(node: BodyNode): void {
      addStructural(node);
      branches.add(node.body);
    }

    function addLabeledJump({ label }: TSESTree.BreakStatement | TSESTree.ContinueStatement): void {
      if (label !== null) add(1);
    }

    function enter(): void {
      scope = { complexity: 0, outer: scope };
    }

    function exit(node: FunctionNode): void {
      const { complexity, outer } = scope;
      scope = outer ?? scope;
      if (complexity <= max) return;
      context.report({
        node: getReportNode(node),
        messageId: "tooComplex",
        data: { complexity: String(complexity), max: String(max) },
      });
    }

    return {
      FunctionDeclaration: enter,
      FunctionExpression: enter,
      ArrowFunctionExpression: enter,
      "FunctionDeclaration:exit": exit,
      "FunctionExpression:exit": exit,
      "ArrowFunctionExpression:exit": exit,
      IfStatement(node) {
        const isElseIf = node.parent.type === AST_NODE_TYPES.IfStatement && node.parent.alternate === node;
        if (isElseIf) add(1);
        else addStructural(node);
        branches.add(node.consequent);
        const { alternate } = node;
        if (alternate === null || alternate.type === AST_NODE_TYPES.IfStatement) return;
        add(1);
        branches.add(alternate);
      },
      ForStatement: addWithBody,
      ForInStatement: addWithBody,
      ForOfStatement: addWithBody,
      WhileStatement: addWithBody,
      DoWhileStatement: addWithBody,
      CatchClause: addWithBody,
      SwitchStatement: addStructural,
      ConditionalExpression(node) {
        addStructural(node);
        branches.add(node.consequent);
        branches.add(node.alternate);
      },
      BreakStatement: addLabeledJump,
      ContinueStatement: addLabeledJump,
      LogicalExpression(node) {
        if (counted.has(node)) return;
        const chain = flattenLogical(node);
        for (const link of chain) counted.add(link);
        if (isJsxShortCircuit(node, chain)) return;
        let previous: string | null = null;
        for (const { operator } of chain) {
          if (operator === "&&" && previous !== "&&") add(1);
          previous = operator;
        }
      },
    };
  },
});
