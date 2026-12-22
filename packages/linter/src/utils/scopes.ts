import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { Scope } from "@typescript-eslint/utils/ts-eslint";

/** The variable `name` refers to in `scope`, or undefined for globals, which have no definition in the file. */
export function findVariable(scope: Scope.Scope, name: string): Scope.Variable | undefined {
  const variable = scope.variables.find((candidate) => candidate.name === name);
  if (variable !== undefined && variable.defs.length > 0) return variable;
  return scope.upper === null ? undefined : findVariable(scope.upper, name);
}

function isParameter(definition: Scope.Definition): definition is Scope.Definitions.ParameterDefinition {
  const type: string = definition.type;
  return type === "Parameter";
}

/** Where `name` is declared as a parameter, or undefined when it is something else. */
export function findParameter(scope: Scope.Scope, name: string): Scope.Definitions.ParameterDefinition | undefined {
  return findVariable(scope, name)?.defs.find(isParameter);
}

/** The identifier a member chain starts with: `trip` in `trip.days.length`. */
export function getRootIdentifier(node: TSESTree.Node): TSESTree.Identifier | undefined {
  if (node.type === AST_NODE_TYPES.MemberExpression) return getRootIdentifier(node.object);
  return node.type === AST_NODE_TYPES.Identifier ? node : undefined;
}

/** Whether the chain starts with a name the file declares itself, so `fetch` or `console` isn't the global one. */
export function isDeclaredInFile(node: TSESTree.Node, scope: Scope.Scope): boolean {
  const root = getRootIdentifier(node);
  return root !== undefined && findVariable(scope, root.name) !== undefined;
}
