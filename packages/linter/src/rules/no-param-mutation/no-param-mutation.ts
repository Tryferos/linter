import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { Scope } from "@typescript-eslint/utils/ts-eslint";
import { createRule } from "../../utils/create-rule.ts";
import { findParameter, getRootIdentifier } from "../../utils/scopes.ts";
import { getMemberName } from "../../utils/static-name.ts";
import { getStaticPath } from "../../utils/static-path.ts";

type MessageIds = "paramMutation" | "paramMethod";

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
const ARRAY_METHODS = new Set<string | null>([
  "copyWithin",
  "fill",
  "pop",
  "push",
  "reverse",
  "shift",
  "sort",
  "splice",
  "unshift",
]);
const METHODS_BY_TYPE = new Map<string, Set<string | null>>([
  ["Array", ARRAY_METHODS],
  ["Map", new Set(["set", "delete", "clear"])],
  ["Set", new Set(["add", "delete", "clear"])],
]);

/** Other objects have methods with the same names, like `router.push`, so only a declared collection type counts. */
function getMutatingMethods(type: TSESTree.TypeNode | undefined): Set<string | null> | undefined {
  if (type?.type === AST_NODE_TYPES.TSArrayType || type?.type === AST_NODE_TYPES.TSTupleType) return ARRAY_METHODS;
  if (type?.type !== AST_NODE_TYPES.TSTypeReference) return undefined;
  return METHODS_BY_TYPE.get(getStaticPath(type.typeName));
}

function getDeclaredType(scope: Scope.Scope, name: string): TSESTree.TypeNode | undefined {
  return findParameter(scope, name)?.name.typeAnnotation?.typeAnnotation;
}

export const noParamMutation = createRule<[], MessageIds>({
  name: "no-param-mutation",
  meta: {
    type: "suggestion",
    docs: {
      category: "modular-code",
      description:
        "Disallow calls that change a parameter, like `Object.assign` and `items.push()`, which `no-param-reassign` misses.",
    },
    messages: {
      paramMutation:
        "`{{call}}` changes the parameter `{{name}}`, which the caller still holds. Return a new value, like `{ ...{{name}}, key: value }`.",
      paramMethod:
        "`{{name}}.{{method}}()` changes the parameter `{{name}}`, which the caller still holds. Work on a copy, or use a method that returns one, like `toSorted`.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    function checkTarget(node: TSESTree.CallExpression): void {
      const call = getStaticPath(node.callee);
      const [target] = node.arguments;
      if (!MUTATING_CALLS.has(call) || target === undefined) return;
      const root = getRootIdentifier(target);
      if (root === undefined || findParameter(context.sourceCode.getScope(node), root.name) === undefined) return;
      context.report({ node: target, messageId: "paramMutation", data: { call, name: root.name } });
    }

    function checkMethod(node: TSESTree.CallExpression): void {
      if (node.callee.type !== AST_NODE_TYPES.MemberExpression) return;
      const { object } = node.callee;
      if (object.type !== AST_NODE_TYPES.Identifier) return;
      const method = getMemberName(node.callee);
      const type = getDeclaredType(context.sourceCode.getScope(node), object.name);
      if (getMutatingMethods(type)?.has(method) !== true) return;
      context.report({ node: object, messageId: "paramMethod", data: { name: object.name, method: String(method) } });
    }

    return {
      CallExpression(node) {
        checkTarget(node);
        checkMethod(node);
      },
    };
  },
});
