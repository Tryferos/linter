import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";

export type FunctionNode =
  | TSESTree.ArrowFunctionExpression
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression;

const FUNCTION_TYPES = new Set<AST_NODE_TYPES>([
  AST_NODE_TYPES.ArrowFunctionExpression,
  AST_NODE_TYPES.FunctionDeclaration,
  AST_NODE_TYPES.FunctionExpression,
]);

export function isFunction(node: TSESTree.Node | null | undefined): node is FunctionNode {
  return node !== null && node !== undefined && FUNCTION_TYPES.has(node.type);
}

/** Functions around `node`, from the innermost to the outermost. */
export function getEnclosingFunctions(node: TSESTree.Node): FunctionNode[] {
  const functions: FunctionNode[] = [];
  for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
    if (isFunction(ancestor)) functions.push(ancestor);
  }
  return functions;
}

/** Name a function is declared with or assigned to, or an empty string for a callback without one. */
export function getFunctionName(node: FunctionNode): string {
  if (node.id) return node.id.name;
  const { parent } = node;
  if (parent.type !== AST_NODE_TYPES.VariableDeclarator || parent.id.type !== AST_NODE_TYPES.Identifier) return "";
  return parent.id.name;
}

interface Returns {
  owner: FunctionNode;
  values: TSESTree.Expression[];
}

/** Collects what each function of a file returns. Spread `listeners` into the rule and read it on `Program:exit`. */
export function createReturnCollector() {
  const returnsByFunction = new Map<TSESTree.Node, Returns>();

  function getReturned(owner: TSESTree.Node): TSESTree.Expression[] {
    return returnsByFunction.get(owner)?.values ?? [];
  }

  function add(owner: FunctionNode, value: TSESTree.Expression): void {
    returnsByFunction.set(owner, { owner, values: [...getReturned(owner), value] });
  }

  return {
    getReturned,
    returnsByFunction,
    listeners: {
      ReturnStatement(node: TSESTree.ReturnStatement) {
        const [owner] = getEnclosingFunctions(node);
        if (owner !== undefined && node.argument !== null) add(owner, node.argument);
      },
      ArrowFunctionExpression(node: TSESTree.ArrowFunctionExpression) {
        if (node.body.type !== AST_NODE_TYPES.BlockStatement) add(node, node.body);
      },
    },
  };
}
