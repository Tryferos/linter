import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";

export interface TopLevelFunction {
  name: string;
  node: TSESTree.FunctionDeclaration | TSESTree.VariableDeclarator;
  params: TSESTree.Parameter[];
  exported: boolean;
}

type ExportDeclaration = TSESTree.ExportNamedDeclaration | TSESTree.ExportDefaultDeclaration;

function isExport(statement: TSESTree.ProgramStatement): statement is ExportDeclaration {
  return (
    statement.type === AST_NODE_TYPES.ExportNamedDeclaration ||
    statement.type === AST_NODE_TYPES.ExportDefaultDeclaration
  );
}

export function unwrapExport(statement: TSESTree.ProgramStatement): TSESTree.Node | null {
  return isExport(statement) ? statement.declaration : statement;
}

export function getTopLevelFunctions(statement: TSESTree.ProgramStatement): TopLevelFunction[] {
  const declaration = unwrapExport(statement);
  const exported = isExport(statement);
  if (declaration?.type === AST_NODE_TYPES.FunctionDeclaration) {
    if (declaration.id === null) return [];
    return [{ name: declaration.id.name, node: declaration, params: declaration.params, exported }];
  }
  if (declaration?.type !== AST_NODE_TYPES.VariableDeclaration) return [];
  return declaration.declarations.flatMap((declarator) => {
    const { id, init } = declarator;
    if (id.type !== AST_NODE_TYPES.Identifier) return [];
    if (init?.type !== AST_NODE_TYPES.ArrowFunctionExpression && init?.type !== AST_NODE_TYPES.FunctionExpression) {
      return [];
    }
    return [{ name: id.name, node: declarator, params: init.params, exported }];
  });
}
