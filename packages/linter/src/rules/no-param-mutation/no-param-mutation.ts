import { AST_NODE_TYPES, type TSESLint, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { getStaticPath } from "../../utils/static-path.ts";

type MessageIds = "paramMutation";

const MUTATING_CALLS = new Set([
  "Object.assign",
  "Object.defineProperty",
  "Object.defineProperties",
  "Object.setPrototypeOf",
  "Reflect.set",
  "Reflect.defineProperty",
  "Reflect.deleteProperty",
  "Reflect.setPrototypeOf",
]);

function getRoot(node: TSESTree.Node): TSESTree.Node {
  return node.type === AST_NODE_TYPES.MemberExpression ? getRoot(node.object) : node;
}

function isParameter(scope: TSESLint.Scope.Scope, name: string): boolean {
  const variable = scope.variables.find((candidate) => candidate.name === name);
  if (variable !== undefined) return variable.defs.some((definition) => definition.type === "Parameter");
  return scope.upper !== null && isParameter(scope.upper, name);
}

export const noParamMutation = createRule<[], MessageIds>({
  name: "no-param-mutation",
  meta: {
    type: "suggestion",
    docs: {
      category: "modular-code",
      description: "Disallow `Object.assign` and similar calls that change a parameter, which `no-param-reassign` misses.",
    },
    messages: {
      paramMutation:
        "`{{call}}` changes the parameter `{{name}}`, which the caller still holds. Return a new value, like `{ ...{{name}}, key: value }`.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      CallExpression(node) {
        const call = getStaticPath(node.callee);
        const [target] = node.arguments;
        if (!MUTATING_CALLS.has(call) || target === undefined) return;
        const root = getRoot(target);
        if (root.type !== AST_NODE_TYPES.Identifier) return;
        if (!isParameter(context.sourceCode.getScope(node), root.name)) return;
        context.report({ node: target, messageId: "paramMutation", data: { call, name: root.name } });
      },
    };
  },
});
