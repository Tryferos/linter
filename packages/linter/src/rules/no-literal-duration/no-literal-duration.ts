import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { allowedFilesSchema, isAllowedFile } from "../../utils/allowed-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { getNumberLiteral } from "../../utils/number-literal.ts";
import { getMemberName, getPropertyKeyName } from "../../utils/static-name.ts";

const DEFAULT_PROPERTIES = [
  "duration",
  "delay",
  "timeout",
  "interval",
  "debounce",
  "throttle",
  "staleTime",
  "gcTime",
  "ttl",
  "maxAge",
];
const DEFAULT_FUNCTIONS = ["setTimeout", "setInterval"];
const DEFAULT_ALLOWED_FILES: string[] = [];
const GLOBAL_OBJECTS = new Set(["globalThis", "window", "self"]);
const DURATION_ARGUMENT_INDEX = 1;

export type NoLiteralDurationOptions = {
  /**
   * Object keys and JSX props that hold a duration.
   * @default ["duration", "delay", "timeout", "interval", "debounce", "throttle", "staleTime", "gcTime", "ttl", "maxAge"]
   */
  properties?: string[];
  /**
   * Functions whose second argument is a duration.
   * @default ["setTimeout", "setInterval"]
   */
  functions?: string[];
  /**
   * Files that define the durations.
   * @default []
   */
  allowedFiles?: string[];
};

type Options = [NoLiteralDurationOptions];
type MessageIds = "noLiteralDuration";

const namesSchema = { type: "array", items: { type: "string" }, uniqueItems: true } as const;

function getCalleeName(callee: TSESTree.Expression): string | null {
  if (callee.type === AST_NODE_TYPES.Identifier) return callee.name;
  if (callee.type !== AST_NODE_TYPES.MemberExpression) return null;
  if (callee.object.type !== AST_NODE_TYPES.Identifier || !GLOBAL_OBJECTS.has(callee.object.name)) return null;
  return getMemberName(callee);
}

export const noLiteralDuration = createRule<Options, MessageIds>({
  name: "no-literal-duration",
  meta: {
    type: "suggestion",
    docs: {
      category: "maintaining",
      description: "Disallow numeric duration literals; use named durations from a shared module.",
    },
    messages: {
      noLiteralDuration: "Replace `{{value}}` with a named duration from your shared module.",
    },
    schema: [
      {
        type: "object",
        properties: { properties: namesSchema, functions: namesSchema, allowedFiles: allowedFilesSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [
    { properties: DEFAULT_PROPERTIES, functions: DEFAULT_FUNCTIONS, allowedFiles: DEFAULT_ALLOWED_FILES },
  ],
  create(
    context,
    [{ properties = DEFAULT_PROPERTIES, functions = DEFAULT_FUNCTIONS, allowedFiles = DEFAULT_ALLOWED_FILES }],
  ) {
    if (isAllowedFile(context.filename, allowedFiles)) return {};
    const propertyNames = new Set(properties);
    const functionNames = new Set(functions);

    function isDurationName(name: string | null): boolean {
      return name !== null && propertyNames.has(name);
    }

    function reportIfDuration(node: TSESTree.Node): void {
      const value = getNumberLiteral(node);
      if (value === null || value === 0) return;
      context.report({ node, messageId: "noLiteralDuration", data: { value: String(value) } });
    }

    return {
      Property(node) {
        if (isDurationName(getPropertyKeyName(node))) reportIfDuration(node.value);
      },
      AssignmentExpression(node) {
        if (node.left.type !== AST_NODE_TYPES.MemberExpression) return;
        if (isDurationName(getMemberName(node.left))) reportIfDuration(node.right);
      },
      JSXAttribute(node) {
        if (node.name.type !== AST_NODE_TYPES.JSXIdentifier || !isDurationName(node.name.name)) return;
        if (node.value?.type !== AST_NODE_TYPES.JSXExpressionContainer) return;
        reportIfDuration(node.value.expression);
      },
      CallExpression(node) {
        const name = getCalleeName(node.callee);
        if (name === null || !functionNames.has(name)) return;
        const durationArgument = node.arguments[DURATION_ARGUMENT_INDEX];
        if (durationArgument !== undefined) reportIfDuration(durationArgument);
      },
    };
  },
});
