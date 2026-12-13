import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { DEFAULT_COMPONENT_FOLDERS, getComponentName, isComponentFile } from "../../utils/component-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { DEFAULT_IGNORED_FOLDERS, foldersSchema } from "../../utils/folders.ts";
import { getTopLevelFunctions } from "../../utils/top-level-declarations.ts";

const DEFAULT_MAX_HELPER_LINES = 30;

export type MainComponentFirstOptions = {
  /**
   * Folders whose `.tsx` files are checked.
   * @default ["components"]
   */
  componentFolders?: string[];
  /**
   * Folders to skip.
   * @default ["components/ui"]
   */
  ignoredFolders?: string[];
  /**
   * Longest helper component allowed next to the main one.
   * @default 30
   */
  maxHelperLines?: number;
};

type Options = [MainComponentFirstOptions];
type MessageIds = "mainFirst" | "smallHelpers" | "otherComponent" | "jsxVariable";

const COMPONENT_NAME = /^[A-Z]/;

function countLines(node: TSESTree.Node): number {
  return node.loc.end.line - node.loc.start.line + 1;
}

function isJsx(node: TSESTree.Node | null): boolean {
  return (
    node?.type === AST_NODE_TYPES.JSXElement ||
    node?.type === AST_NODE_TYPES.JSXFragment ||
    (node?.type === AST_NODE_TYPES.ConditionalExpression && (isJsx(node.consequent) || isJsx(node.alternate))) ||
    (node?.type === AST_NODE_TYPES.LogicalExpression && isJsx(node.right))
  );
}

function isInside(node: TSESTree.Node, container: TSESTree.Node): boolean {
  return node === container || (node.type !== AST_NODE_TYPES.Program && isInside(node.parent, container));
}

function enclosingComponent(program: TSESTree.Program, node: TSESTree.Node): string | undefined {
  return program.body
    .flatMap(getTopLevelFunctions)
    .find(({ name, node: component }) => COMPONENT_NAME.test(name) && isInside(node, component))?.name;
}

export const mainComponentFirst = createRule<Options, MessageIds>({
  name: "main-component-first",
  meta: {
    type: "suggestion",
    docs: {
      category: "components",
      description:
        "Require a component file to start with the exported component it is named after, export no other component, keep helpers small, and keep JSX out of variables.",
    },
    messages: {
      mainFirst: "Start the file with its exported component `{{component}}`. Helpers go after it.",
      smallHelpers:
        "`{{name}}` is {{lines}} lines. Helpers next to a component have at most {{max}} lines; move it to its own file.",
      jsxVariable:
        "`{{name}}` stores JSX inside `{{component}}`. Make it a component, or write the JSX where it is rendered.",
      otherComponent:
        "`{{name}}` is a second exported component in `{{component}}`'s file. Move it to its own file, or name it `{{component}}…` if it is part of `{{component}}`.",
    },
    schema: [
      {
        type: "object",
        properties: {
          componentFolders: foldersSchema,
          ignoredFolders: foldersSchema,
          maxHelperLines: { type: "integer", minimum: 1 },
        },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(
    context,
    [
      {
        componentFolders = DEFAULT_COMPONENT_FOLDERS,
        ignoredFolders = DEFAULT_IGNORED_FOLDERS,
        maxHelperLines = DEFAULT_MAX_HELPER_LINES,
      },
    ],
  ) {
    if (!isComponentFile(context.filename, { componentFolders, ignoredFolders })) return {};
    const component = getComponentName(context.filename);

    return {
      Program(program) {
        const [first, ...helpers] = program.body.flatMap(getTopLevelFunctions);
        if (first !== undefined && (first.name !== component || !first.exported)) {
          context.report({ node: first.node, messageId: "mainFirst", data: { component } });
        }
        for (const { name, node, exported } of helpers) {
          const isPartOfComponent = exported && name.startsWith(component);
          if (exported && !isPartOfComponent && COMPONENT_NAME.test(name)) {
            context.report({ node, messageId: "otherComponent", data: { name, component } });
            continue;
          }
          const lines = countLines(node);
          if (isPartOfComponent || lines <= maxHelperLines) continue;
          context.report({
            node,
            messageId: "smallHelpers",
            data: { name, lines: String(lines), max: String(maxHelperLines) },
          });
        }
      },
      VariableDeclarator(declarator) {
        if (!isJsx(declarator.init)) return;
        const owner = enclosingComponent(context.sourceCode.ast, declarator);
        if (owner === undefined) return;
        context.report({
          node: declarator,
          messageId: "jsxVariable",
          data: { name: context.sourceCode.getText(declarator.id), component: owner },
        });
      },
    };
  },
});
