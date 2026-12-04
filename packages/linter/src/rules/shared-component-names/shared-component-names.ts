import { basename } from "node:path";
import { DEFAULT_COMPONENT_FOLDERS, isComponentFile } from "../../utils/component-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { foldersSchema } from "../../utils/folders.ts";
import { type Aliases, aliasesSchema, getImporters } from "../../utils/importers.ts";
import { DEFAULT_SOURCE_ROOT, getSourcePath, sourceRootSchema } from "../../utils/source-files.ts";

const SHARED_SUFFIX = ".shared.tsx";
const MIN_SHARED_IMPORTERS = 2;
const DEFAULT_IGNORED_FOLDERS = ["components/ui", "components/shared"];

export type SharedComponentNamesOptions = {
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
   * Folders whose `.tsx` files are checked.
   * @default ["components"]
   */
  componentFolders?: string[];
  /**
   * Folders to skip.
   * @default ["components/ui", "components/shared"]
   */
  ignoredFolders?: string[];
};

type Options = [SharedComponentNamesOptions];
type MessageIds = "markShared" | "unmarkShared";

export const sharedComponentNames = createRule<Options, MessageIds>({
  name: "shared-component-names",
  meta: {
    type: "suggestion",
    docs: {
      category: "structure",
      description: "Require the `.shared.tsx` suffix on components used by two or more files, and only on those.",
    },
    messages: {
      markShared: "`{{file}}` is used by {{count}} files. Rename it to `{{name}}.shared.tsx`.",
      unmarkShared:
        "`{{file}}` is marked as shared but is used by fewer than two files ({{count}}). Rename it to `{{name}}.tsx`.",
    },
    schema: [
      {
        type: "object",
        properties: {
          sourceRoot: sourceRootSchema,
          aliases: aliasesSchema,
          componentFolders: foldersSchema,
          ignoredFolders: foldersSchema,
        },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [
    {
      sourceRoot: DEFAULT_SOURCE_ROOT,
      componentFolders: DEFAULT_COMPONENT_FOLDERS,
      ignoredFolders: DEFAULT_IGNORED_FOLDERS,
    },
  ],
  create(
    context,
    [
      {
        sourceRoot = DEFAULT_SOURCE_ROOT,
        aliases,
        componentFolders = DEFAULT_COMPONENT_FOLDERS,
        ignoredFolders = DEFAULT_IGNORED_FOLDERS,
      },
    ],
  ) {
    const { cwd, filename } = context;
    const sourcePath = getSourcePath({ cwd, filename, sourceRoot });
    if (sourcePath === null || !isComponentFile(sourcePath, { componentFolders, ignoredFolders })) return {};
    const importers = getImporters({ cwd, filename, sourceRoot, aliases });
    if (importers === null) return {};
    const file = basename(sourcePath);
    const isShared = importers.length >= MIN_SHARED_IMPORTERS;
    if (isShared === file.endsWith(SHARED_SUFFIX)) return {};
    return {
      Program(node) {
        context.report({
          node,
          messageId: isShared ? "markShared" : "unmarkShared",
          data: { file, count: String(importers.length), name: file.replace(/(\.shared)?\.tsx$/, "") },
        });
      },
    };
  },
});
