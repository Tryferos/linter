import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { getModelFileName } from "../../utils/model-path.ts";

const MODEL_SUFFIX = "Model";

type Options = [];
type MessageIds = "importNamespace" | "exportNamespace" | "keepName" | "noDestructuring";

function toCamelCase(kebabCase: string): string {
  return kebabCase.replaceAll(/-([a-z0-9])/g, (_, letter: string) => letter.toUpperCase());
}

function getNamespaceName(source: string): string | null {
  const modelFileName = getModelFileName(source);
  return modelFileName === null ? null : `${toCamelCase(modelFileName)}${MODEL_SUFFIX}`;
}

function getModuleExportName(node: TSESTree.Identifier | TSESTree.StringLiteral): string {
  return node.type === AST_NODE_TYPES.Identifier ? node.name : node.value;
}

function isNamespaceImport(node: TSESTree.ImportDeclaration, name: string): boolean {
  const [specifier, ...others] = node.specifiers;
  return (
    others.length === 0 &&
    specifier?.type === AST_NODE_TYPES.ImportNamespaceSpecifier &&
    specifier.local.name === name
  );
}

export const modelNamespaceImport = createRule<Options, MessageIds>({
  name: "model-namespace-import",
  meta: {
    type: "suggestion",
    docs: {
      category: "models",
      description: "Require models to be imported, re-exported and used as a namespace named after the file.",
    },
    messages: {
      importNamespace: 'Import a model as a namespace: `import * as {{name}} from "{{source}}"`.',
      exportNamespace: 'Export a model as a namespace: `export * as {{name}} from "{{source}}"`.',
      keepName: "Keep the model name `{{name}}` when importing it.",
      noDestructuring: "Call model rules through the namespace, `{{name}}.rule(data)`. Don't destructure it.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    function checkImportedName(specifier: TSESTree.ImportClause): void {
      if (specifier.type !== AST_NODE_TYPES.ImportSpecifier) return;
      const name = getModuleExportName(specifier.imported);
      if (!name.endsWith(MODEL_SUFFIX) || specifier.local.name === name) return;
      context.report({ node: specifier, messageId: "keepName", data: { name } });
    }

    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        const name = getNamespaceName(source);
        if (name === null) {
          node.specifiers.forEach(checkImportedName);
        } else if (!isNamespaceImport(node, name)) {
          context.report({ node, messageId: "importNamespace", data: { name, source } });
        }
      },
      ExportNamedDeclaration(node) {
        if (node.source === null) return;
        const source = node.source.value;
        const name = getNamespaceName(source);
        if (name === null) return;
        context.report({ node, messageId: "exportNamespace", data: { name, source } });
      },
      ExportAllDeclaration(node) {
        const source = node.source.value;
        const name = getNamespaceName(source);
        if (name === null) return;
        if (node.exported !== null && getModuleExportName(node.exported) === name) return;
        context.report({ node, messageId: "exportNamespace", data: { name, source } });
      },
      VariableDeclarator(node) {
        if (node.id.type !== AST_NODE_TYPES.ObjectPattern || node.init?.type !== AST_NODE_TYPES.Identifier) return;
        const { name } = node.init;
        if (!name.endsWith(MODEL_SUFFIX)) return;
        context.report({ node, messageId: "noDestructuring", data: { name } });
      },
    };
  },
});
