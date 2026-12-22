import { existsSync, readdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";
import { DEFAULT_IGNORED_FOLDERS, foldersSchema, isInFolder } from "../../utils/folders.ts";
import { DEFAULT_SOURCE_ROOT, sourceRootSchema } from "../../utils/source-files.ts";

const DEFAULT_PRIMITIVES: Record<string, string> = {
  button: "Button",
  dialog: "Dialog",
  hr: "Separator",
  input: "Input",
  kbd: "Kbd",
  label: "Label",
  progress: "Progress",
  select: "NativeSelect",
  table: "Table",
  textarea: "Textarea",
};

const WORD_START = /([a-z0-9])([A-Z])/g;

export type PreferUiPrimitivesOptions = {
  /**
   * Folder the primitive folders are in, relative to where the linter runs.
   * @default "src"
   */
  sourceRoot?: string;
  /**
   * Folders with the primitive components, relative to `sourceRoot`. Files in them may use the elements.
   * @default ["components/ui"]
   */
  primitiveFolders?: string[];
  /**
   * Elements and the primitive that replaces each. An element is reported only when its primitive's `.tsx` file, in
   * kebab-case or PascalCase like `native-select.tsx` or `NativeSelect.tsx`, is in a primitive folder. Replaces the defaults.
   * @default { button: "Button", dialog: "Dialog", hr: "Separator", input: "Input", kbd: "Kbd", label: "Label", progress: "Progress", select: "NativeSelect", table: "Table", textarea: "Textarea" }
   */
  primitives?: Record<string, string>;
};

type Options = [PreferUiPrimitivesOptions];
type MessageIds = "usePrimitive";

type Primitive = { component: string; folder: string };

function isDirectory(path: string): boolean {
  return existsSync(path) && statSync(path).isDirectory();
}

/** An element passed to a prop, like `render={<button />}`, picks the element a primitive renders as. */
function isRenderTarget(element: TSESTree.JSXOpeningElement): boolean {
  let holder: TSESTree.Node = element.parent.parent;
  if (holder.type === AST_NODE_TYPES.ArrowFunctionExpression) holder = holder.parent;
  if (holder.type === AST_NODE_TYPES.JSXExpressionContainer) holder = holder.parent;
  return holder.type === AST_NODE_TYPES.JSXAttribute;
}

function primitiveFiles(component: string): string[] {
  return [`${component.replaceAll(WORD_START, "$1-$2").toLowerCase()}.tsx`, `${component}.tsx`];
}

export const preferUiPrimitives = createRule<Options, MessageIds>({
  name: "prefer-ui-primitives",
  meta: {
    type: "suggestion",
    docs: {
      category: "design-system",
      description: "Disallow HTML elements that a UI primitive replaces, like `<button>` when `components/ui` has a `Button`.",
    },
    messages: {
      usePrimitive: "Use `<{{component}}>` from `{{folder}}` instead of `<{{element}}>`, so the design system styles it in one place.",
    },
    schema: [
      {
        type: "object",
        properties: {
          sourceRoot: sourceRootSchema,
          primitiveFolders: foldersSchema,
          primitives: { type: "object", additionalProperties: { type: "string", minLength: 1 } },
        },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(
    context,
    [{ sourceRoot = DEFAULT_SOURCE_ROOT, primitiveFolders = DEFAULT_IGNORED_FOLDERS, primitives = DEFAULT_PRIMITIVES }],
  ) {
    if (isInFolder(context.filename, primitiveFolders)) return {};
    const folderFiles = primitiveFolders
      .map((folder) => ({ folder, path: resolve(context.cwd, sourceRoot, folder) }))
      .filter(({ path }) => isDirectory(path))
      .map(({ folder, path }) => ({ folder, files: readdirSync(path) }));
    const available = new Map<string, Primitive>();
    for (const [element, component] of Object.entries(primitives)) {
      const names = primitiveFiles(component);
      const match = folderFiles.find(({ files }) => files.some((file) => names.includes(file)));
      if (match !== undefined) available.set(element, { component, folder: match.folder });
    }
    return {
      JSXOpeningElement(node) {
        if (node.name.type !== AST_NODE_TYPES.JSXIdentifier) return;
        const element = node.name.name;
        const primitive = available.get(element);
        if (primitive === undefined || isRenderTarget(node)) return;
        context.report({ node: node.name, messageId: "usePrimitive", data: { ...primitive, element } });
      },
    };
  },
});
