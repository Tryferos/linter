import { dirname, resolve } from "node:path";
import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { type Aliases, aliasesSchema, resolveTarget } from "../../utils/importers.ts";
import { DEFAULT_SOURCE_ROOT, getPathInside, getSourcePath, sourceRootSchema } from "../../utils/source-files.ts";

type Kind = "components" | "hooks" | "lib" | "data";

export type NoHookImportsOptions = {
  /**
   * Folder to check, relative to where the linter runs.
   * @default "src"
   */
  sourceRoot?: string;
  /**
   * Import prefixes mapped to folders, like `paths` in `tsconfig.json`.
   * @default `@/` points to `sourceRoot`
   */
  aliases?: Aliases;
  /** Folder name for each kind, as in `file-kind-placement`. */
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

type Options = [NoHookImportsOptions];
type MessageIds = "hookImport";

const KINDS: Kind[] = ["components", "hooks", "lib", "data"];
const folderSchema = { type: "string", minLength: 1 } as const;

function isTypeSpecifier(specifier: TSESTree.ImportClause): boolean {
  return specifier.type === AST_NODE_TYPES.ImportSpecifier && specifier.importKind === "type";
}

export const noHookImports = createRule<Options, MessageIds>({
  name: "no-hook-imports",
  meta: {
    type: "problem",
    docs: {
      category: "structure",
      description: "Disallow importing hooks into `lib` and `data` files, so plain code stays free of React and stores.",
    },
    messages: {
      hookImport:
        "`{{folder}}/` holds plain code, so it can't import `{{source}}` from `{{hooks}}/`. Pass what it needs in as a parameter, or move the code to `{{hooks}}/`.",
    },
    schema: [
      {
        type: "object",
        properties: {
          sourceRoot: sourceRootSchema,
          aliases: aliasesSchema,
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
  defaultOptions: [{}],
  create(context, [{ sourceRoot = DEFAULT_SOURCE_ROOT, aliases = { "@/": sourceRoot }, folders: customFolders }]) {
    const { cwd, filename } = context;
    const sourcePath = getSourcePath({ cwd, filename, sourceRoot });
    if (sourcePath === null) return {};
    const folders = { components: "components", hooks: "hooks", lib: "lib", data: "data", ...customFolders };
    const kindOfFolder = new Map(KINDS.map((kind) => [folders[kind], kind]));
    const kindOf = (path: string) =>
      dirname(path)
        .split("/")
        .map((segment) => kindOfFolder.get(segment))
        .findLast((kind) => kind !== undefined);
    const fileKind = kindOf(sourcePath);
    if (fileKind !== "lib" && fileKind !== "data") return {};
    const folder = folders[fileKind];

    const root = resolve(cwd, sourceRoot);
    const importer = resolve(cwd, filename);
    const absoluteAliases = Object.fromEntries(
      Object.entries(aliases).map(([prefix, folder]) => [prefix, resolve(cwd, folder)]),
    );

    function check(source: TSESTree.Node): void {
      if (source.type !== AST_NODE_TYPES.Literal || typeof source.value !== "string") return;
      const target = resolveTarget(source.value, importer, absoluteAliases);
      const targetPath = target === null ? null : getPathInside(root, target);
      if (targetPath === null || kindOf(targetPath) !== "hooks") return;
      const data = { folder, source: source.value, hooks: folders.hooks };
      context.report({ node: source, messageId: "hookImport", data });
    }

    return {
      ImportDeclaration(node) {
        if (node.importKind === "type" || node.specifiers.every(isTypeSpecifier)) return;
        check(node.source);
      },
      ImportExpression(node) {
        check(node.source);
      },
    };
  },
});
