import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";
import { findImportCycle } from "../../utils/import-cycles.ts";
import { aliasesSchema, type Aliases } from "../../utils/importers.ts";
import { DEFAULT_SOURCE_ROOT, sourceRootSchema } from "../../utils/source-files.ts";

export type NoImportCycleOptions = {
  /**
   * Folder to check, relative to where the linter runs.
   * @default "src"
   */
  sourceRoot?: string;
  /**
   * Import prefixes mapped to folders, relative to where the linter runs.
   * @default `@/` points to `sourceRoot`
   */
  aliases?: Aliases;
};

type Options = [NoImportCycleOptions];
type MessageIds = "noImportCycle";
type ImportNode = TSESTree.ImportDeclaration | TSESTree.ExportNamedDeclaration | TSESTree.ExportAllDeclaration;

function isTypeSpecifier(specifier: TSESTree.ImportClause | TSESTree.ExportSpecifier): boolean {
  if (specifier.type === AST_NODE_TYPES.ExportSpecifier) return specifier.exportKind === "type";
  return specifier.type === AST_NODE_TYPES.ImportSpecifier && specifier.importKind === "type";
}

function isTypeOnly(node: ImportNode): boolean {
  if (node.type === AST_NODE_TYPES.ExportAllDeclaration) return node.exportKind === "type";
  const kind = node.type === AST_NODE_TYPES.ImportDeclaration ? node.importKind : node.exportKind;
  return kind === "type" || (node.specifiers.length > 0 && node.specifiers.every(isTypeSpecifier));
}

export const noImportCycle = createRule<Options, MessageIds>({
  name: "no-import-cycle",
  meta: {
    type: "problem",
    docs: {
      category: "structure",
      description: "Disallow imports that lead back to the importing file.",
    },
    messages: {
      noImportCycle:
        "This import leads back to this file: {{cycle}}. Move what the files share into a file that imports neither.",
    },
    schema: [
      {
        type: "object",
        properties: { sourceRoot: sourceRootSchema, aliases: aliasesSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ sourceRoot = DEFAULT_SOURCE_ROOT, aliases }]) {
    const { cwd, filename } = context;
    function check(node: ImportNode): void {
      if (node.source === null || isTypeOnly(node)) return;
      const cycle = findImportCycle({ cwd, filename, sourceRoot, aliases, specifier: node.source.value });
      if (cycle === null) return;
      context.report({ node, messageId: "noImportCycle", data: { cycle: cycle.join(" → ") } });
    }
    return { ImportDeclaration: check, ExportNamedDeclaration: check, ExportAllDeclaration: check };
  },
});
