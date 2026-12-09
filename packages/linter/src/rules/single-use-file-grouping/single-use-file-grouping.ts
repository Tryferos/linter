import { readdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { createRule } from "../../utils/create-rule.ts";
import { DEFAULT_IGNORED_FOLDERS, foldersSchema, isInFolder } from "../../utils/folders.ts";
import { type Aliases, aliasesSchema, getImporters } from "../../utils/importers.ts";
import {
  DEFAULT_KIND_FOLDERS,
  DEFAULT_SOURCE_ROOT,
  getSourcePath,
  isTestFile,
  sourceRootSchema,
  stripExtensions,
} from "../../utils/source-files.ts";

export type SingleUseFileGroupingOptions = {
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
  /**
   * Folders that group files by kind.
   * @default ["actions", "components", "data", "errors", "hooks", "lib", "middleware", "models", "parsers", "providers", "queries", "schemas", "shared", "stores", "tables", "types", "ui", "utils"]
   */
  kindFolders?: string[];
  /**
   * Folders to skip.
   * @default ["components/ui"]
   */
  ignoredFolders?: string[];
};

type Options = [SingleUseFileGroupingOptions];
type MessageIds = "groupWithOwner";

function toFolderName(file: string): string {
  return stripExtensions(file)
    .replaceAll(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replaceAll("_", "-")
    .toLowerCase();
}

/** The root and every entry that is imported, only from inside the group. */
function collectGroup(root: string, entries: string[], importersOf: (path: string) => string[] | null): Set<string> {
  const group = new Set([root]);
  let size = 0;
  while (group.size > size) {
    size = group.size;
    for (const entry of entries) {
      const importers = importersOf(entry);
      if (importers !== null && importers.length > 0 && importers.every((importer) => group.has(importer))) group.add(entry);
    }
  }
  return group;
}

export const singleUseFileGrouping = createRule<Options, MessageIds>({
  name: "single-use-file-grouping",
  meta: {
    type: "suggestion",
    docs: {
      category: "structure",
      description: "Require a file used only by one sibling to move into a concern folder with it.",
    },
    messages: {
      groupWithOwner:
        "`{{file}}` is only used by `{{owner}}`, so they share a concern. Move both into a folder in `{{kind}}/`, such as `{{kind}}/{{folder}}/`.",
    },
    schema: [
      {
        type: "object",
        properties: {
          sourceRoot: sourceRootSchema,
          aliases: aliasesSchema,
          kindFolders: foldersSchema,
          ignoredFolders: foldersSchema,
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
        sourceRoot = DEFAULT_SOURCE_ROOT,
        aliases,
        kindFolders = DEFAULT_KIND_FOLDERS,
        ignoredFolders = DEFAULT_IGNORED_FOLDERS,
      },
    ],
  ) {
    const { cwd, filename } = context;
    const sourcePath = getSourcePath({ cwd, filename, sourceRoot });
    if (sourcePath === null || isInFolder(sourcePath, ignoredFolders)) return {};
    const kind = basename(dirname(sourcePath));
    if (!kindFolders.includes(kind)) return {};
    const importers = getImporters({ cwd, filename, sourceRoot, aliases });
    if (importers === null) return {};
    const [owner, ...otherImporters] = importers;
    if (owner === undefined || otherImporters.length > 0) return {};
    const kindFolder = dirname(owner);
    if (kindFolder !== dirname(resolve(cwd, filename))) return {};
    const entries = readdirSync(kindFolder)
      .filter((name) => !isTestFile(name))
      .map((name) => join(kindFolder, name));
    const importersOf = (path: string) => getImporters({ cwd, filename: path, sourceRoot, aliases });
    const isOneConcern = entries.some((root) => collectGroup(root, entries, importersOf).size === entries.length);
    if (isOneConcern) return {};
    return {
      Program(node) {
        context.report({
          node,
          messageId: "groupWithOwner",
          data: { file: basename(sourcePath), owner: basename(owner), kind, folder: toFolderName(owner) },
        });
      },
    };
  },
});
