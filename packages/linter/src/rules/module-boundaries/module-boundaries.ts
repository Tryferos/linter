import { existsSync, readdirSync } from "node:fs";
import { basename, resolve } from "node:path";
import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";
import { normalizePath } from "../../utils/folders.ts";
import { matchesAnyGlob } from "../../utils/globs.ts";
import { type Aliases, aliasesSchema, resolveAliases, resolveTarget } from "../../utils/importers.ts";
import {
  compileLayers,
  DEFAULT_ENTRIES,
  DEFAULT_LAYERS,
  type ImportPolicy,
  type Layer,
  type LayerMatch,
  layersSchema,
  matchLayer,
  SCRIPT_EXTENSION,
  toPascalCase,
} from "../../utils/layers.ts";
import { isIdentifier } from "../../utils/static-name.ts";
import { DEFAULT_SOURCE_ROOT, getPathInside, getSourcePath, sourceRootSchema } from "../../utils/source-files.ts";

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
type MessageIds =
  | "higherLayer"
  | "otherModule"
  | "notEntry"
  | "unlayered"
  | "entryExport"
  | "submodule"
  | "missingEntry";
type Relationship = "ancestor" | "descendant" | "sibling";

const DEFAULT_POLICIES: Record<Relationship, ImportPolicy> = { ancestor: "any", descendant: "entry", sibling: "entry" };

function isStringLiteral(node: TSESTree.Node): node is TSESTree.StringLiteral {
  return node.type === AST_NODE_TYPES.Literal && typeof node.value === "string";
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
  const { id } = declaration;
  return isIdentifier(id) ? [{ node: id, name: id.name }] : [];
}

/** Whether `folder` is a module folder without an entry file. A module that is a single file is its own entry. */
function lacksEntry(folder: string, { entries = DEFAULT_ENTRIES }: Layer): boolean {
  if (!existsSync(folder)) return false;
  const files = readdirSync(folder, { recursive: true }).map(String);
  return !files.some((file) => matchesAnyGlob(normalizePath(file).replace(SCRIPT_EXTENSION, ""), entries));
}

function formatEntries({ entries = DEFAULT_ENTRIES }: Layer): string {
  return entries.map((entry) => `\`${entry}\``).join(", ");
}

function countShared(first: string[], second: string[]): number {
  const index = first.findIndex((module, position) => module !== second[position]);
  return index === -1 ? first.length : index;
}

/** How a module relates to one that shares its first `shared` folders, or null when they are the same. */
function getRelationship(shared: number, target: string[], importer: string[]): Relationship | null {
  if (shared === target.length) return shared === importer.length ? null : "ancestor";
  return shared === importer.length ? "descendant" : "sibling";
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
      submodule: "`{{module}}` can't import `{{source}}` from its {{relationship}} `{{target}}`.",
      missingEntry: "`{{module}}` has no entry ({{entries}}). Add one, so other modules import it through it.",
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
  defaultOptions: [{}],
  create(context, [{ sourceRoot = DEFAULT_SOURCE_ROOT, aliases, layers = DEFAULT_LAYERS, allowUnlayered = true }]) {
    const { cwd, filename } = context;
    const path = getSourcePath({ cwd, filename, sourceRoot });
    if (path === null) return {};
    const compiled = compileLayers(layers);
    const importer = matchLayer(path, compiled);
    if (importer === null) {
      if (allowUnlayered) return {};
      return {
        Program(node) {
          context.report({ node, messageId: "unlayered" });
        },
      };
    }

    const root = resolve(cwd, sourceRoot);
    const absoluteAliases = resolveAliases(cwd, aliases ?? { "@/": sourceRoot });
    const { module: importerModule, modules: importerModules, layer: importerLayer, index: importerIndex } = importer;
    const policies = { ...DEFAULT_POLICIES, ...importerLayer.submodules };

    /** A project whose modules have no entries has nothing else to import. `requireEntry` reports the missing entry. */
    function reportNotEntry(node: TSESTree.StringLiteral, module: string, layer: Layer): void {
      if (lacksEntry(resolve(root, module), layer)) return;
      context.report({ node, messageId: "notEntry", data: { module, entries: formatEntries(layer) } });
    }

    function checkSubmodule(node: TSESTree.StringLiteral, target: LayerMatch): void {
      const shared = countShared(target.modules, importerModules);
      const relationship = getRelationship(shared, target.modules, importerModules);
      const policy = relationship === null ? "any" : policies[relationship];
      if (policy === "any") return;
      const module = target.modules[relationship === "ancestor" ? shared - 1 : shared];
      if (policy === "entry") {
        const isPublic = target.isEntry && target.modules.length <= shared + 1;
        if (!isPublic) reportNotEntry(node, String(module), target.layer);
        return;
      }
      const data = { module: importerModules.at(-1), source: node.value, relationship, target: module };
      context.report({ node, messageId: "submodule", data });
    }

    function checkTarget(node: TSESTree.StringLiteral, target: LayerMatch): void {
      const source = node.value;
      if (target.module === importerModule) {
        checkSubmodule(node, target);
        return;
      }
      if (target.index > importerIndex) {
        context.report({ node, messageId: "higherLayer", data: { from: importerLayer.name, to: target.layer.name, source } });
        return;
      }
      if (target.layer.isolated !== true) return;
      if (target.index === importerIndex) {
        context.report({ node, messageId: "otherModule", data: { module: importerModule, layer: target.layer.name, source } });
        return;
      }
      if (target.isEntry && target.modules.length === 1) return;
      reportNotEntry(node, target.module, target.layer);
    }

    function checkSource(source: TSESTree.Node | null): void {
      if (source === null || !isStringLiteral(source)) return;
      const file = resolveTarget(source.value, resolve(cwd, filename), absoluteAliases);
      const targetPath = file === null ? null : getPathInside(root, file);
      const target = targetPath === null ? null : matchLayer(targetPath, compiled);
      if (target !== null) checkTarget(source, target);
    }

    const moduleName = toPascalCase(basename(importerModule));
    const isCheckedEntry = importerLayer.isolated === true && importer.isEntry && importerModules.length === 1;
    const expectedExports = isCheckedEntry
      ? (importerLayer.entryExports ?? []).map((name) => name.replaceAll("{Module}", moduleName))
      : [];

    function checkEntryExport(node: TSESTree.Node, name: string): void {
      if (expectedExports.length === 0 || expectedExports.includes(name)) return;
      const expected = expectedExports.map((exported) => `\`${exported}\``).join(" or ");
      context.report({ node, messageId: "entryExport", data: { module: importerModule, expected, name } });
    }

    const modulesWithoutEntry =
      importerLayer.requireEntry === true
        ? importerModules.filter((module) => lacksEntry(resolve(root, module), importerLayer))
        : [];

    return {
      Program(node) {
        for (const module of modulesWithoutEntry) {
          context.report({ node, messageId: "missingEntry", data: { module, entries: formatEntries(importerLayer) } });
        }
      },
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
