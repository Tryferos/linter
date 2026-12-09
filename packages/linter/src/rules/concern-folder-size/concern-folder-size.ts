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
type MessageIds = "tooFew" | "onlyFolder";

function countFiles(folder: string): number {
  return readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isFile() && !isTestFile(entry.name)).length;
}

function isOnlyEntry(folder: string): boolean {
  return readdirSync(dirname(folder)).filter((name) => !isTestFile(name)).length === 1;
}

export const concernFolderSize = createRule<Options, MessageIds>({
  name: "concern-folder-size",
  meta: {
    type: "suggestion",
    docs: {
      category: "structure",
      description:
        "Require a concern folder inside a kind folder, such as `components/header/`, to hold at least two files and to have siblings.",
    },
    messages: {
      tooFew:
        "The concern folder `{{folder}}/` holds one file. Move it back to `{{kind}}/`, or add the files that share its concern.",
      onlyFolder: "`{{folder}}/` is the only entry in `{{kind}}/`, so it groups nothing. Move its files up into `{{kind}}/`.",
    },
    schema: [
      {
        type: "object",
        properties: { sourceRoot: sourceRootSchema, kindFolders: foldersSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ sourceRoot = DEFAULT_SOURCE_ROOT, kindFolders = DEFAULT_KIND_FOLDERS }]) {
    const { cwd, filename } = context;
    const sourcePath = getSourcePath({ cwd, filename, sourceRoot });
    if (sourcePath === null) return {};
    const folder = basename(dirname(sourcePath));
    const kind = basename(dirname(dirname(sourcePath)));
    if (kindFolders.includes(folder) || !kindFolders.includes(kind)) return {};
    const folderPath = dirname(resolve(cwd, filename));
    if (!existsSync(folderPath)) return {};
    const messageIds: MessageIds[] = [];
    if (countFiles(folderPath) < MIN_FILES) messageIds.push("tooFew");
    if (isOnlyEntry(folderPath)) messageIds.push("onlyFolder");
    return {
      Program(node) {
        for (const messageId of messageIds) context.report({ node, messageId, data: { folder, kind } });
      },
    };
  },
});
