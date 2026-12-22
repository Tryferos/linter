import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { allowedFilesSchema, formatAllowedFiles, isAllowedFile } from "../../utils/allowed-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { getStaticPath } from "../../utils/static-path.ts";

const DEFAULT_ALLOWED_FILES = ["logger.ts"];
const CONSOLE_PATHS = new Set(["console", "globalThis.console", "window.console", "self.console"]);

export type NoConsoleOptions = {
  /**
   * Files that may use `console`.
   * @default ["logger.ts"]
   */
  allowedFiles?: string[];
};

type Options = [NoConsoleOptions];
type MessageIds = "noConsole";

export const noConsole = createRule<Options, MessageIds>({
  name: "no-console",
  meta: {
    type: "suggestion",
    docs: {
      category: "maintaining",
      description: "Disallow `console` outside the logger module.",
    },
    messages: {
      noConsole: "Don't use `console` directly. Log through the logger in {{allowedFiles}}.",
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
    const data = { allowedFiles: formatAllowedFiles(allowedFiles) };
    return {
      MemberExpression(node) {
        if (!CONSOLE_PATHS.has(getStaticPath(node.object))) return;
        context.report({ node, messageId: "noConsole", data });
      },
      VariableDeclarator(node) {
        if (node.id.type !== AST_NODE_TYPES.ObjectPattern || !CONSOLE_PATHS.has(getStaticPath(node.init ?? node.id))) {
          return;
        }
        context.report({ node, messageId: "noConsole", data });
      },
    };
  },
});
