import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { allowedFilesSchema, formatAllowedFiles, isAllowedFile } from "../../utils/allowed-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { getMemberName } from "../../utils/static-name.ts";

const DEFAULT_ALLOWED_FILES = ["environment.ts"];

export type NoProcessEnvOptions = {
  /**
   * Files that may read the environment.
   * @default ["environment.ts"]
   */
  allowedFiles?: string[];
};

type Options = [NoProcessEnvOptions];
type MessageIds = "noProcessEnv";

function isEnvSource(object: TSESTree.Expression): boolean {
  if (object.type === AST_NODE_TYPES.Identifier) return object.name === "process";
  if (object.type === AST_NODE_TYPES.MetaProperty) return object.meta.name === "import" && object.property.name === "meta";
  return false;
}

export const noProcessEnv = createRule<Options, MessageIds>({
  name: "no-process-env",
  meta: {
    type: "suggestion",
    docs: {
      category: "maintaining",
      description: "Disallow `process.env` and `import.meta.env` outside the environment module.",
    },
    messages: {
      noProcessEnv: "Read environment variables only in {{allowedFiles}}, then import the typed values from there.",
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
      MemberExpression(node) {
        if (getMemberName(node) !== "env") return;
        if (!isEnvSource(node.object)) return;
        context.report({ node, messageId: "noProcessEnv", data: { allowedFiles: formatAllowedFiles(allowedFiles) } });
      },
    };
  },
});
