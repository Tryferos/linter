import { parse } from "@typescript-eslint/parser";
import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";

export function parseExpression(code: string): TSESTree.Expression {
  const [statement] = parse(code, { jsx: true }).body;
  if (statement?.type !== AST_NODE_TYPES.ExpressionStatement) throw new Error("Expected an expression");
  return statement.expression;
}

export function parseMember(code: string): TSESTree.MemberExpression {
  const expression = parseExpression(code);
  if (expression.type !== AST_NODE_TYPES.MemberExpression) throw new Error("Expected a member expression");
  return expression;
}
