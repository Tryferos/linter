import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { compileLayers, DEFAULT_LAYERS, type Layer, layersSchema, matchLayer } from "../../utils/layers.ts";
import { DEFAULT_SOURCE_ROOT, getSourcePath, sourceRootSchema } from "../../utils/source-files.ts";

export type NoBarrelFileOptions = {
  /**
   * Folder whose isolated module entries may re-export, relative to where the linter runs.
   * @default "src"
   */
  sourceRoot?: string;
  /** Layers from `module-boundaries`. The entry of a module in an isolated layer may re-export. */
  layers?: Layer[];
};

type Options = [NoBarrelFileOptions];
type MessageIds = "noBarrelFile";

function isReExport(statement: TSESTree.ProgramStatement): boolean {
  if (statement.type === AST_NODE_TYPES.ExportAllDeclaration) return true;
  return statement.type === AST_NODE_TYPES.ExportNamedDeclaration && statement.declaration === null;
}

function isImportOrReExport(statement: TSESTree.ProgramStatement): boolean {
  return statement.type === AST_NODE_TYPES.ImportDeclaration || isReExport(statement);
}

export const noBarrelFile = createRule<Options, MessageIds>({
  name: "no-barrel-file",
  meta: {
    type: "suggestion",
    docs: {
      category: "structure",
      description: "Disallow files that only re-export other modules, except the entries of isolated modules.",
    },
    messages: {
      noBarrelFile: "This file only re-exports other modules. Import from them directly.",
    },
    schema: [
      {
        type: "object",
        properties: { sourceRoot: sourceRootSchema, layers: layersSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ sourceRoot = DEFAULT_SOURCE_ROOT, layers = DEFAULT_LAYERS }]) {
    const path = getSourcePath({ cwd: context.cwd, filename: context.filename, sourceRoot });
    const module = path === null ? null : matchLayer(path, compileLayers(layers));
    if (module?.layer.isolated === true && module.isEntry) return {};
    return {
      Program(node) {
        const [first] = node.body.filter(isReExport);
        if (first === undefined || !node.body.every(isImportOrReExport)) return;
        context.report({ node: first, messageId: "noBarrelFile" });
      },
    };
  },
});
