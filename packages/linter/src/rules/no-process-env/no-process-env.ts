import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { allowedFilesSchema, formatAllowedFiles, isAllowedFile } from "../../utils/allowed-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { getMemberName, getPropertyKeyName } from "../../utils/static-name.ts";

const DEFAULT_ALLOWED_FILES = ["environment.ts"];

export type NoProcessEnvOptions = {
  /**
   * Files that may read the environment.
   * @default ["environment.ts"]
   */
  allowedFiles?: string[];
};

type Options = [NoProcessEnvOptions];
type MessageIds = "noProcessEnv" | "noDefault";

function isEnvSource(object: TSESTree.Expression): boolean {
  if (object.type === AST_NODE_TYPES.Identifier) return object.name === "process";
  if (object.type === AST_NODE_TYPES.MetaProperty) return object.meta.name === "import" && object.property.name === "meta";
  return false;
}

function isEnvObject(node: TSESTree.Node): node is TSESTree.MemberExpression {
  return node.type === AST_NODE_TYPES.MemberExpression && getMemberName(node) === "env" && isEnvSource(node.object);
}

function getEnvVariableName(node: TSESTree.Expression): string | null {
  if (node.type !== AST_NODE_TYPES.MemberExpression || !isEnvObject(node.object)) return null;
  return getMemberName(node);
}

function getDefaultedNames(pattern: TSESTree.ObjectPattern): { node: TSESTree.Node; name: string }[] {
  return pattern.properties.flatMap((property) => {
    if (property.type !== AST_NODE_TYPES.Property || property.value.type !== AST_NODE_TYPES.AssignmentPattern) return [];
    const name = getPropertyKeyName(property);
    return name === null ? [] : [{ node: property, name }];
  });
}

export const noProcessEnv = createRule<Options, MessageIds>({
  name: "no-process-env",
  meta: {
    type: "suggestion",
    docs: {
      category: "maintaining",
      description:
        "Disallow `process.env` and `import.meta.env` outside the environment module, and default values inside it.",
    },
    messages: {
      noProcessEnv: "Read environment variables only in {{allowedFiles}}, then import the typed values from there.",
      noDefault:
        "`{{name}}` gets a default value, so a deploy that forgets it runs with the default instead of failing. Require the variable.",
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
    if (isAllowedFile(context.filename, allowedFiles)) {
      return {
        LogicalExpression(node) {
          const name = getEnvVariableName(node.left);
          if (node.operator === "&&" || name === null) return;
          context.report({ node, messageId: "noDefault", data: { name } });
        },
        VariableDeclarator({ id, init }) {
          if (id.type !== AST_NODE_TYPES.ObjectPattern || init === null || !isEnvObject(init)) return;
          for (const { node, name } of getDefaultedNames(id)) {
            context.report({ node, messageId: "noDefault", data: { name } });
          }
        },
      };
    }
    return {
      MemberExpression(node) {
        if (getMemberName(node) !== "env") return;
        if (!isEnvSource(node.object)) return;
        context.report({ node, messageId: "noProcessEnv", data: { allowedFiles: formatAllowedFiles(allowedFiles) } });
      },
    };
  },
});
