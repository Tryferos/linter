import { basename, dirname } from "node:path";
import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { DEFAULT_SOURCE_ROOT, getSourcePath, sourceRootSchema } from "../../utils/source-files.ts";
import { getTopLevelFunctions } from "../../utils/top-level-declarations.ts";

type Kind = "components" | "hooks" | "lib" | "data";

interface KindFolders {
  components: string;
  hooks: string;
  lib: string;
  data: string;
}

interface NamedExport {
  name: string;
  kind: Kind;
  node: TSESTree.Node;
}

const KINDS: Kind[] = ["components", "hooks", "lib", "data"];
const DEFAULT_FOLDERS: KindFolders = { components: "components", hooks: "hooks", lib: "lib", data: "data" };
const COMPONENT_NAME = /^[A-Z]/;
const HOOK_NAME = /^use[A-Z]/;

export type FileKindPlacementOptions = {
  /**
   * Folder to check, relative to where the linter runs.
   * @default "src"
   */
  sourceRoot?: string;
  /** Folder name for each kind. */
  folders?: {
    /** @default "components" */
    components?: string;
    /** @default "hooks" */
    hooks?: string;
    /** @default "lib" */
    lib?: string;
    /** @default "data" */
    data?: string;
  };
};

type Options = [FileKindPlacementOptions];
type MessageIds = "misplacedExport" | "componentsNeedJsx";

const folderSchema = { type: "string", minLength: 1 } as const;

function getFunctionKind(name: string): Kind {
  if (HOOK_NAME.test(name)) return "hooks";
  return COMPONENT_NAME.test(name) ? "components" : "lib";
}

function getExports(statement: TSESTree.ExportNamedDeclaration): NamedExport[] {
  const functions = getTopLevelFunctions(statement).map(({ name, node }) => ({ name, node, kind: getFunctionKind(name) }));
  if (statement.declaration?.type !== AST_NODE_TYPES.VariableDeclaration) return functions;
  const functionNodes = new Set<TSESTree.Node>(functions.map(({ node }) => node));
  const values = statement.declaration.declarations.flatMap((declarator): NamedExport[] => {
    if (functionNodes.has(declarator) || declarator.id.type !== AST_NODE_TYPES.Identifier) return [];
    return [{ name: declarator.id.name, kind: "data", node: declarator }];
  });
  return [...functions, ...values];
}

export const fileKindPlacement = createRule<Options, MessageIds>({
  name: "file-kind-placement",
  meta: {
    type: "suggestion",
    docs: {
      category: "structure",
      description: "Require components, hooks, functions and plain values to live in the folder of their kind.",
    },
    messages: {
      misplacedExport: "`{{name}}` belongs in a `{{home}}/` folder, not in `{{folder}}/`. Move it next to the code of its kind.",
      componentsNeedJsx:
        "Files in `{{folder}}/` are `.tsx` components. Move `{{file}}` to `{{hooks}}/`, `{{lib}}/` or `{{data}}/`.",
    },
    schema: [
      {
        type: "object",
        properties: {
          sourceRoot: sourceRootSchema,
          folders: {
            type: "object",
            properties: { components: folderSchema, hooks: folderSchema, lib: folderSchema, data: folderSchema },
            additionalProperties: false,
          },
        },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ sourceRoot: DEFAULT_SOURCE_ROOT, folders: DEFAULT_FOLDERS }],
  create(context, [{ sourceRoot = DEFAULT_SOURCE_ROOT, folders: customFolders }]) {
    const folders = { ...DEFAULT_FOLDERS, ...customFolders };
    const sourcePath = getSourcePath({ cwd: context.cwd, filename: context.filename, sourceRoot });
    if (sourcePath === null) return {};
    const folder = dirname(sourcePath)
      .split("/")
      .findLast((segment) => KINDS.some((kind) => folders[kind] === segment));
    const fileKind = KINDS.find((kind) => folders[kind] === folder);
    if (folder === undefined || fileKind === undefined) return {};
    if (fileKind === "components" && !sourcePath.endsWith(".tsx")) {
      return {
        Program(node) {
          context.report({ node, messageId: "componentsNeedJsx", data: { ...folders, folder, file: basename(sourcePath) } });
        },
      };
    }
    return {
      ExportNamedDeclaration(statement) {
        for (const { name, kind, node } of getExports(statement)) {
          if (kind === fileKind || kind === "data") continue;
          context.report({ node, messageId: "misplacedExport", data: { name, home: folders[kind], folder } });
        }
      },
    };
  },
});
