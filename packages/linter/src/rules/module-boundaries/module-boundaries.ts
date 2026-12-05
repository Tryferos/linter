import { dirname, relative, resolve } from "node:path";
import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { normalizePath } from "../../utils/folders.ts";
import { type Aliases, aliasesSchema } from "../../utils/importers.ts";
import {
  compileLayers,
  DEFAULT_ENTRIES,
  DEFAULT_LAYERS,
  type Layer,
  type LayerMatch,
  layersSchema,
  matchLayer,
  toPascalCase,
} from "../../utils/layers.ts";
import { DEFAULT_SOURCE_ROOT, getSourcePath, sourceRootSchema } from "../../utils/source-files.ts";

export type { Layer };

export type ModuleBoundariesOptions = {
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
   * Layers from the bottom up. A layer imports itself and the layers before it.
   * @default shared (data, hooks, lib, models, types, utils), ui (components/ui), components, features (features/*, isolated), app (app, pages)
   */
  layers?: Layer[];
  /**
   * Allow files in the source root that belong to no layer.
   * @default true
   */
  allowUnlayered?: boolean;
};

type Options = [ModuleBoundariesOptions];
type MessageIds = "higherLayer" | "otherModule" | "notEntry" | "unlayered" | "entryExport";

interface ResolveContext {
  cwd: string;
  filename: string;
  root: string;
  aliases: Aliases;
}

function isStringLiteral(node: TSESTree.Node): node is TSESTree.StringLiteral {
  return node.type === AST_NODE_TYPES.Literal && typeof node.value === "string";
}

/** Path of the imported file relative to the source root, or null for packages and files outside it. */
function resolveSourcePath(specifier: string, { cwd, filename, root, aliases }: ResolveContext): string | null {
  const alias = Object.entries(aliases).find(([prefix]) => specifier.startsWith(prefix));
  let target: string;
  if (specifier.startsWith(".")) target = resolve(dirname(resolve(cwd, filename)), specifier);
  else if (alias === undefined) return null;
  else target = resolve(cwd, alias[1], specifier.slice(alias[0].length));
  const path = normalizePath(relative(root, target));
  return path.startsWith("..") || resolve(path) === path ? null : path;
}

function getExportedNames(node: TSESTree.ExportNamedDeclaration): { node: TSESTree.Node; name: string }[] {
  if (node.exportKind === "type") return [];
  const { declaration } = node;
  if (declaration === null) {
    return node.specifiers.flatMap((specifier) =>
      specifier.exportKind === "type" ? [] : [{ node: specifier, name: getName(specifier.exported) }],
    );
  }
  if (declaration.type === AST_NODE_TYPES.VariableDeclaration) {
    return declaration.declarations.flatMap(({ id }) =>
      id.type === AST_NODE_TYPES.Identifier ? [{ node: id, name: id.name }] : [],
    );
  }
  if ("id" in declaration && declaration.id?.type === AST_NODE_TYPES.Identifier) {
    const isTypeOnly =
      declaration.type === AST_NODE_TYPES.TSTypeAliasDeclaration ||
      declaration.type === AST_NODE_TYPES.TSInterfaceDeclaration;
    return isTypeOnly ? [] : [{ node: declaration.id, name: declaration.id.name }];
  }
  return [];
}

function getName(node: TSESTree.Identifier | TSESTree.StringLiteral): string {
  return node.type === AST_NODE_TYPES.Identifier ? node.name : node.value;
}

export const moduleBoundaries = createRule<Options, MessageIds>({
  name: "module-boundaries",
  meta: {
    type: "problem",
    docs: {
      category: "structure",
      description:
        "Require each layer to import only itself and the layers below it, and isolated modules to be imported through their entry.",
    },
    messages: {
      higherLayer:
        "The {{from}} layer can't import `{{source}}` from the {{to}} layer, which builds on it. Move what both need down to {{from}} or below.",
      otherModule:
        "`{{module}}` can't import `{{source}}` from another {{layer}} module. Move what both need to a lower layer.",
      notEntry: "Import `{{module}}` through its entry ({{entries}}), not its internal files.",
      unlayered: "This file belongs to no layer. Add its folder to a layer in `module-boundaries`.",
      entryExport: "The entry of `{{module}}` exports only {{expected}}, not `{{name}}`.",
    },
    schema: [
      {
        type: "object",
        properties: {
          sourceRoot: sourceRootSchema,
          aliases: aliasesSchema,
          layers: layersSchema,
          allowUnlayered: { type: "boolean" },
        },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ sourceRoot: DEFAULT_SOURCE_ROOT, layers: DEFAULT_LAYERS, allowUnlayered: true }],
  create(context, [{ sourceRoot = DEFAULT_SOURCE_ROOT, aliases, layers = DEFAULT_LAYERS, allowUnlayered = true }]) {
    const { cwd, filename } = context;
    const path = getSourcePath({ cwd, filename, sourceRoot });
    if (path === null) return {};
    const compiled = compileLayers(layers);
    const importer = matchLayer(path, layers, compiled);
    if (importer === null) {
      if (allowUnlayered) return {};
      return {
        Program(node) {
          context.report({ node, messageId: "unlayered" });
        },
      };
    }

    const root = resolve(cwd, sourceRoot);
    const resolveContext = { cwd, filename, root, aliases: aliases ?? { "@/": sourceRoot } };
    const { module: importerModule, layer: importerLayer, index: importerIndex } = importer;

    function checkTarget(node: TSESTree.StringLiteral, target: LayerMatch): void {
      const source = node.value;
      if (target.module === importerModule) return;
      if (target.index > importerIndex) {
        context.report({ node, messageId: "higherLayer", data: { from: importerLayer.name, to: target.layer.name, source } });
        return;
      }
      if (target.layer.isolated !== true) return;
      if (target.index === importerIndex) {
        context.report({ node, messageId: "otherModule", data: { module: importerModule, layer: target.layer.name, source } });
        return;
      }
      if (target.isEntry) return;
      const entries = (target.layer.entries ?? DEFAULT_ENTRIES).map((entry) => `\`${entry}\``).join(", ");
      context.report({ node, messageId: "notEntry", data: { module: target.module, entries } });
    }

    function checkSource(source: TSESTree.Node | null): void {
      if (source === null || !isStringLiteral(source)) return;
      const targetPath = resolveSourcePath(source.value, resolveContext);
      const target = targetPath === null ? null : matchLayer(targetPath, layers, compiled);
      if (target !== null) checkTarget(source, target);
    }

    const moduleName = toPascalCase(importerModule.split("/").at(-1) ?? "");
    const isCheckedEntry = importerLayer.isolated === true && importer.isEntry;
    const expectedExports = isCheckedEntry
      ? (importerLayer.entryExports ?? []).map((name) => name.replaceAll("{Module}", moduleName))
      : [];

    function checkEntryExport(node: TSESTree.Node, name: string): void {
      if (expectedExports.length === 0 || expectedExports.includes(name)) return;
      const expected = expectedExports.map((exported) => `\`${exported}\``).join(" or ");
      context.report({ node, messageId: "entryExport", data: { module: importerModule, expected, name } });
    }

    return {
      ImportDeclaration(node) {
        checkSource(node.source);
      },
      ImportExpression(node) {
        checkSource(node.source);
      },
      ExportAllDeclaration(node) {
        checkSource(node.source);
        checkEntryExport(node, "*");
      },
      ExportNamedDeclaration(node) {
        checkSource(node.source);
        for (const { node: exported, name } of getExportedNames(node)) checkEntryExport(exported, name);
      },
      ExportDefaultDeclaration(node) {
        checkEntryExport(node, "default");
      },
    };
  },
});
