import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { allowedFilesSchema, isAllowedFile } from "../../utils/allowed-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { getNumberLiteral } from "../../utils/number-literal.ts";
import { getPropertyKeyName } from "../../utils/static-name.ts";

const DEFAULT_PROPERTIES = ["x", "y"];
const DEFAULT_MODULES = ["motion", "motion/react", "motion/react-m", "motion/react-client", "framer-motion"];

export type NoLiteralOffsetOptions = {
  /**
   * Object keys that hold an animation offset.
   * @default ["x", "y"]
   */
  properties?: string[];
  /**
   * Animation libraries. Only files importing one of them are checked.
   * @default ["motion", "motion/react", "motion/react-m", "motion/react-client", "framer-motion"]
   */
  modules?: string[];
  /**
   * Files that define the offsets.
   * @default []
   */
  allowedFiles?: string[];
};

type Options = [NoLiteralOffsetOptions];
type MessageIds = "noLiteralOffset";

const namesSchema = { type: "array", items: { type: "string" }, uniqueItems: true } as const;

function getOffset(node: TSESTree.Node): number {
  if (node.type === AST_NODE_TYPES.UnaryExpression && node.operator === "-") return -getOffset(node.argument);
  return getNumberLiteral(node) ?? 0;
}

export const noLiteralOffset = createRule<Options, MessageIds>({
  name: "no-literal-offset",
  meta: {
    type: "suggestion",
    docs: {
      category: "maintaining",
      description: "Disallow numeric animation offsets; use named offsets from a shared module.",
    },
    messages: {
      noLiteralOffset: "Replace `{{value}}` with a named offset from your shared motion module.",
    },
    schema: [
      {
        type: "object",
        properties: { properties: namesSchema, modules: namesSchema, allowedFiles: allowedFilesSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ properties = DEFAULT_PROPERTIES, modules = DEFAULT_MODULES, allowedFiles }]) {
    if (isAllowedFile(context.filename, allowedFiles)) return {};
    const propertyNames = new Set<string | null>(properties);
    const moduleNames = new Set(modules);
    let importsAnimation = false;

    return {
      ImportDeclaration(node) {
        if (moduleNames.has(node.source.value)) importsAnimation = true;
      },
      Property(node) {
        if (!importsAnimation || !propertyNames.has(getPropertyKeyName(node))) return;
        const value = getOffset(node.value);
        if (value === 0) return;
        context.report({ node: node.value, messageId: "noLiteralOffset", data: { value: String(value) } });
      },
    };
  },
});
