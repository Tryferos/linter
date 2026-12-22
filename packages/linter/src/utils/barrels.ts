import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

function isReExport(statement: TSESTree.ProgramStatement): boolean {
  if (statement.type === AST_NODE_TYPES.ExportAllDeclaration) return true;
  return statement.type === AST_NODE_TYPES.ExportNamedDeclaration && statement.declaration === null;
}

/** The first export of a file that only imports and re-exports, or undefined for a file with code of its own. */
export function findBarrelExport({ body }: TSESTree.Program): TSESTree.ProgramStatement | undefined {
  const isBarrel = body.every((statement) => statement.type === AST_NODE_TYPES.ImportDeclaration || isReExport(statement));
  return isBarrel ? body.find(isReExport) : undefined;
}
