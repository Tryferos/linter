import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { allowedFilesSchema, isAllowedFile } from "../../utils/allowed-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { getNumberLiteral } from "../../utils/number-literal.ts";
import { getJsxName } from "../../utils/jsx-names.ts";
import { getMemberName, getPropertyKeyName } from "../../utils/static-name.ts";
import { getStaticPath } from "../../utils/static-path.ts";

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
const GLOBAL_OBJECTS = ["globalThis", "window", "self"];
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
  defaultOptions: [{}],
  create(
    context,
    [{ properties = DEFAULT_PROPERTIES, functions = DEFAULT_FUNCTIONS, allowedFiles }],
  ) {
    if (isAllowedFile(context.filename, allowedFiles)) return {};
    const propertyNames = new Set<string | null>(properties);
    const functionPaths = new Set(functions.flatMap((name) => [name, ...GLOBAL_OBJECTS.map((object) => `${object}.${name}`)]));

    function isDurationName(name: string | null): boolean {
      return propertyNames.has(name);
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
        if (!isDurationName(getJsxName(node.name))) return;
        if (node.value?.type !== AST_NODE_TYPES.JSXExpressionContainer) return;
        reportIfDuration(node.value.expression);
      },
      CallExpression(node) {
        if (!functionPaths.has(getStaticPath(node.callee))) return;
        const durationArgument = node.arguments[DURATION_ARGUMENT_INDEX];
        if (durationArgument !== undefined) reportIfDuration(durationArgument);
      },
    };
  },
});
