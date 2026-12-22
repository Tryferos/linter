import { allowedFilesSchema, formatAllowedFiles, isAllowedFile } from "../../utils/allowed-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { isDeclaredInFile } from "../../utils/scopes.ts";
import { getStaticPath } from "../../utils/static-path.ts";

const DEFAULT_ALLOWED_FILES = ["api-client.ts"];
const FETCH_PATHS = new Set(["fetch", "globalThis.fetch", "window.fetch", "self.fetch"]);

export type NoRawFetchOptions = {
  /**
   * Files that may call `fetch`.
   * @default ["api-client.ts"]
   */
  allowedFiles?: string[];
};

type Options = [NoRawFetchOptions];
type MessageIds = "noRawFetch";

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
  defaultOptions: [{}],
  create(context, [{ allowedFiles = DEFAULT_ALLOWED_FILES }]) {
    if (isAllowedFile(context.filename, allowedFiles)) return {};
    return {
      CallExpression(node) {
        if (!FETCH_PATHS.has(getStaticPath(node.callee))) return;
        if (isDeclaredInFile(node.callee, context.sourceCode.getScope(node))) return;
        context.report({ node, messageId: "noRawFetch", data: { allowedFiles: formatAllowedFiles(allowedFiles) } });
      },
    };
  },
});
