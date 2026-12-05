import { relative } from "node:path";
import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { normalizePath } from "../../utils/folders.ts";
import { globsSchema, matchesAnyGlob } from "../../utils/globs.ts";

const SCRIPT = "{ts,tsx,mts,cts,js,jsx,mjs,cjs}";
const TOOL_FILES = [
  `**/*.config.${SCRIPT}`,
  "**/*.stories.{ts,tsx,js,jsx}",
  "**/.storybook/**",
  "**/*.d.ts",
  `**/convex/{schema,http,crons}.${SCRIPT}`,
];
const NEXT_ROUTE_FILES = [
  "page",
  "layout",
  "template",
  "loading",
  "error",
  "global-error",
  "not-found",
  "default",
  "opengraph-image",
  "twitter-image",
  "icon",
  "apple-icon",
  "sitemap",
  "robots",
  "manifest",
];
const NEXT_FILES = [`**/app/**/{${NEXT_ROUTE_FILES.join(",")}}.${SCRIPT}`, "**/pages/**"];

export type Framework = "next";

export type NoDefaultExportOptions = {
  /**
   * Globs of files that may have a default export, relative to where the linter runs. Replaces the defaults.
   * @default config, Storybook, declaration and Convex files, and with `framework: "next"` Next.js route files
   */
  allowedFiles?: string[];
  /** Adds the files the framework loads by their default export. */
  framework?: Framework;
};

type Options = [NoDefaultExportOptions];
type MessageIds = "noDefaultExport";

function defaultAllowedFiles(framework: Framework | undefined): string[] {
  return framework === "next" ? [...TOOL_FILES, ...NEXT_FILES] : TOOL_FILES;
}

function isDefaultName(name: TSESTree.Identifier | TSESTree.StringLiteral): boolean {
  return (name.type === AST_NODE_TYPES.Identifier ? name.name : name.value) === "default";
}

export const noDefaultExport = createRule<Options, MessageIds>({
  name: "no-default-export",
  meta: {
    type: "suggestion",
    docs: {
      category: "structure",
      description: "Disallow default exports, except in files a framework or tool loads by their default export.",
    },
    messages: {
      noDefaultExport: "Use a named export. A default export lets every importer give it a different name.",
    },
    schema: [
      {
        type: "object",
        properties: { allowedFiles: globsSchema, framework: { type: "string", enum: ["next"] } },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ allowedFiles, framework }]) {
    const path = normalizePath(relative(context.cwd, context.filename));
    if (matchesAnyGlob(path, allowedFiles ?? defaultAllowedFiles(framework))) return {};
    return {
      ExportDefaultDeclaration(node) {
        context.report({ node, messageId: "noDefaultExport" });
      },
      ExportSpecifier(node) {
        if (!isDefaultName(node.exported)) return;
        context.report({ node, messageId: "noDefaultExport" });
      },
    };
  },
});
