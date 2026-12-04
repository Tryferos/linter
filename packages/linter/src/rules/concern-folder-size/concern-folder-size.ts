import { existsSync, readdirSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { createRule } from "../../utils/create-rule.ts";
import { foldersSchema } from "../../utils/folders.ts";
import {
  DEFAULT_KIND_FOLDERS,
  DEFAULT_SOURCE_ROOT,
  getSourcePath,
  isTestFile,
  sourceRootSchema,
} from "../../utils/source-files.ts";

const MIN_FILES = 2;

export type ConcernFolderSizeOptions = {
  /**
   * Folder to check, relative to where the linter runs.
   * @default "src"
   */
  sourceRoot?: string;
  /**
   * Folders that group files by kind.
   * @default ["actions", "components", "data", "errors", "hooks", "lib", "middleware", "models", "parsers", "providers", "queries", "schemas", "shared", "stores", "tables", "types", "ui", "utils"]
   */
  kindFolders?: string[];
};

type Options = [ConcernFolderSizeOptions];
type MessageIds = "tooFew";

function countFiles(folder: string): number {
  return readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isFile() && !isTestFile(entry.name)).length;
}

export const concernFolderSize = createRule<Options, MessageIds>({
  name: "concern-folder-size",
  meta: {
    type: "suggestion",
    docs: {
      category: "structure",
      description: "Require a concern folder inside a kind folder, such as `components/header/`, to hold at least two files.",
    },
    messages: {
      tooFew:
        "The concern folder `{{folder}}/` holds one file. Move it back to `{{kind}}/`, or add the files that share its concern.",
    },
    schema: [
      {
        type: "object",
        properties: { sourceRoot: sourceRootSchema, kindFolders: foldersSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ sourceRoot: DEFAULT_SOURCE_ROOT, kindFolders: DEFAULT_KIND_FOLDERS }],
  create(context, [{ sourceRoot = DEFAULT_SOURCE_ROOT, kindFolders = DEFAULT_KIND_FOLDERS }]) {
    const { cwd, filename } = context;
    const sourcePath = getSourcePath({ cwd, filename, sourceRoot });
    if (sourcePath === null) return {};
    const folder = basename(dirname(sourcePath));
    const kind = basename(dirname(dirname(sourcePath)));
    if (kindFolders.includes(folder) || !kindFolders.includes(kind)) return {};
    const folderPath = dirname(resolve(cwd, filename));
    if (!existsSync(folderPath) || countFiles(folderPath) >= MIN_FILES) return {};
    return {
      Program(node) {
        context.report({ node, messageId: "tooFew", data: { folder, kind } });
      },
    };
  },
});
