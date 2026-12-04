import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { allowedFilesSchema, formatAllowedFiles, isAllowedFile } from "../../utils/allowed-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { getMemberName } from "../../utils/static-name.ts";

const DEFAULT_ALLOWED_FILES = ["api-client.ts"];
const GLOBAL_OBJECTS = new Set(["globalThis", "window", "self"]);

export type NoRawFetchOptions = {
  /**
   * Files that may call `fetch`.
   * @default ["api-client.ts"]
   */
  allowedFiles?: string[];
};

type Options = [NoRawFetchOptions];
type MessageIds = "noRawFetch";

function isGlobalFetch(callee: TSESTree.Expression): boolean {
  if (callee.type === AST_NODE_TYPES.Identifier) return callee.name === "fetch";
  if (callee.type !== AST_NODE_TYPES.MemberExpression) return false;
  if (callee.object.type !== AST_NODE_TYPES.Identifier) return false;
  return GLOBAL_OBJECTS.has(callee.object.name) && getMemberName(callee) === "fetch";
}

export const noRawFetch = createRule<Options, MessageIds>({
  name: "no-raw-fetch",
  meta: {
    type: "suggestion",
    docs: {
      category: "maintaining",
      description: "Disallow calling the global `fetch` outside the API client module.",
    },
    messages: {
      noRawFetch: "Don't call `fetch` directly. Go through the API client in {{allowedFiles}}.",
    },
    schema: [
      {
        type: "object",
        properties: { allowedFiles: allowedFilesSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ allowedFiles: DEFAULT_ALLOWED_FILES }],
  create(context, [{ allowedFiles = DEFAULT_ALLOWED_FILES }]) {
    if (isAllowedFile(context.filename, allowedFiles)) return {};
    return {
      CallExpression(node) {
        if (!isGlobalFetch(node.callee)) return;
        context.report({ node, messageId: "noRawFetch", data: { allowedFiles: formatAllowedFiles(allowedFiles) } });
      },
    };
  },
});
