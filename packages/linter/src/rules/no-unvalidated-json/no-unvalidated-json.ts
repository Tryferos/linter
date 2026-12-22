import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";
import { type FunctionNode, getEnclosingFunctions, isFunction } from "../../utils/functions.ts";
import { getMemberName } from "../../utils/static-name.ts";
import { getStaticPath } from "../../utils/static-path.ts";

type MessageIds = "unvalidatedJson";

/** `JSON.parse(text)` and `response.json()`, whose type is `any` whatever the text holds. */
function readsJson({ callee, arguments: args }: TSESTree.CallExpression): boolean {
  if (getStaticPath(callee) === "JSON.parse") return true;
  return callee.type === AST_NODE_TYPES.MemberExpression && getMemberName(callee) === "json" && args.length === 0;
}

function isUnknown(type: TSESTree.TypeNode | undefined): boolean {
  if (type?.type === AST_NODE_TYPES.TSUnknownKeyword) return true;
  if (type?.type !== AST_NODE_TYPES.TSTypeReference || getStaticPath(type.typeName) !== "Promise") return false;
  return isUnknown(type.typeArguments?.params[0]);
}

function returnsUnknown(owner: FunctionNode | undefined): boolean {
  return isUnknown(owner?.returnType?.typeAnnotation);
}

/** A callback's result goes to the function it is passed to, like the next `.then`. */
function isCallback({ parent }: FunctionNode): boolean {
  return parent.type === AST_NODE_TYPES.CallExpression;
}

/** Whether the value is used as it is. Passed to another function, like `schema.parse`, that function checks it. */
function isTrusted(value: TSESTree.CallExpression | TSESTree.AwaitExpression): boolean {
  const { parent } = value;
  if (parent.type === AST_NODE_TYPES.AwaitExpression) return isTrusted(parent);
  if (parent.type === AST_NODE_TYPES.VariableDeclarator) return !isUnknown(parent.id.typeAnnotation?.typeAnnotation);
  if (parent.type === AST_NODE_TYPES.MemberExpression) return getMemberName(parent) !== "then";
  if (parent.type === AST_NODE_TYPES.ReturnStatement) return !returnsUnknown(getEnclosingFunctions(parent)[0]);
  return isFunction(parent) && !isCallback(parent) && !returnsUnknown(parent);
}

export const noUnvalidatedJson = createRule<[], MessageIds>({
  name: "no-unvalidated-json",
  meta: {
    type: "problem",
    docs: {
      category: "types",
      description: "Require the result of `JSON.parse` and `response.json()` to be validated, or typed `unknown`.",
    },
    messages: {
      unvalidatedJson:
        "Nothing checks that this JSON has the shape the code expects. Pass it to a schema, like `userSchema.parse(…)`, or type it `unknown` and narrow it.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      CallExpression(node) {
        if (readsJson(node) && isTrusted(node)) context.report({ node, messageId: "unvalidatedJson" });
      },
    };
  },
});
