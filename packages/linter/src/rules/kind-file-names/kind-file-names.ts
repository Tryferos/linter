import { posix } from "node:path";
import type { JSONSchema4 } from "@typescript-eslint/utils/json-schema";
import { createRule } from "../../utils/create-rule.ts";
import { DEFAULT_IGNORED_FOLDERS, foldersSchema, isInFolder } from "../../utils/folders.ts";
import { escapeRegExp } from "../../utils/globs.ts";
import { DEFAULT_SOURCE_ROOT, getSourcePath, sourceRootSchema } from "../../utils/source-files.ts";

export type KindFileNamesOptions = {
  /**
   * Folder to check, relative to where the linter runs.
   * @default "src"
   */
  sourceRoot?: string;
  /**
   * File name patterns for each kind folder, like `{ models: ["{kebab-case}.model.ts"] }`. `{kebab-case}`,
   * `{PascalCase}` and `{camelCase}` match a name in that case, `{folder-name}` the file's folder, `*` anything and
   * `{a,b}` either.
   */
  kindFiles?: Record<string, string[]>;
  /**
   * Folders whose files follow another project's conventions.
   * @default ["components/ui"]
   */
  ignoredFolders?: string[];
};

type Options = [KindFileNamesOptions];
type MessageIds = "fileName";

const NAME_CASES: [string, string][] = [
  ["kebab-case", "[a-z0-9]+(?:-[a-z0-9]+)*"],
  ["PascalCase", "[A-Z][a-zA-Z0-9]*"],
  ["camelCase", "[a-z][a-zA-Z0-9]*"],
];
const PATTERN_TOKEN = /\{([^}]*)\}|\*|[.+?^$()|[\]\\]/g;

const kindFilesSchema: JSONSchema4 = {
  type: "object",
  additionalProperties: { type: "array", items: { type: "string", minLength: 1 }, minItems: 1, uniqueItems: true },
};

function toRegExp(pattern: string, folder: string): RegExp {
  const placeholders = new Map([...NAME_CASES, ["folder-name", escapeRegExp(folder)]]);
  const source = pattern.replaceAll(PATTERN_TOKEN, (token, braces?: string) => {
    if (braces !== undefined) {
      return placeholders.get(braces) ?? `(?:${braces.split(",").map(escapeRegExp).join("|")})`;
    }
    if (token === "*") return ".*";
    return `\\${token}`;
  });
  return new RegExp(`^${source}$`);
}

/** The closest of the file's folders that is a kind folder, with its patterns. */
function findKind(folders: string[], kindFiles: Record<string, string[]>): { kind: string; patterns: string[] } | null {
  const kinds = new Map(Object.entries(kindFiles));
  for (const kind of folders.toReversed()) {
    const patterns = kinds.get(kind);
    if (patterns !== undefined) return { kind, patterns };
  }
  return null;
}

export const kindFileNames = createRule<Options, MessageIds>({
  name: "kind-file-names",
  meta: {
    type: "suggestion",
    docs: {
      category: "structure",
      description: "Require the files in each kind folder, such as `models/`, to follow its name pattern.",
    },
    messages: {
      fileName: "`{{file}}` is in a `{{kind}}` folder, whose files are named like {{patterns}}.",
    },
    schema: [
      {
        type: "object",
        properties: { sourceRoot: sourceRootSchema, kindFiles: kindFilesSchema, ignoredFolders: foldersSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ sourceRoot = DEFAULT_SOURCE_ROOT, kindFiles = {}, ignoredFolders = DEFAULT_IGNORED_FOLDERS }]) {
    const { cwd, filename } = context;
    const path = getSourcePath({ cwd, filename, sourceRoot });
    if (path === null || isInFolder(path, ignoredFolders)) return {};
    const match = findKind(posix.dirname(path).split("/"), kindFiles);
    if (match === null) return {};
    const { kind, patterns } = match;
    const file = posix.basename(path);
    const folder = posix.basename(posix.dirname(path));
    if (patterns.some((pattern) => toRegExp(pattern, folder).test(file))) return {};
    return {
      Program(node) {
        const data = { file, kind, patterns: patterns.map((pattern) => `\`${pattern}\``).join(", ") };
        context.report({ node, messageId: "fileName", data });
      },
    };
  },
});
