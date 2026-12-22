import { findBarrelExport } from "../../utils/barrels.ts";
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

const PACKAGE_ENTRY = /^index\.\w+$/;
/** Tools load files like `postcss.config.js` from a fixed path. */
const CONFIG_FILE = /\.config\.\w+$/;

export const noBarrelFile = createRule<Options, MessageIds>({
  name: "no-barrel-file",
  meta: {
    type: "suggestion",
    docs: {
      category: "structure",
      description: "Disallow files that only re-export other modules, except the entries of the package and of isolated modules.",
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
    const { cwd, filename } = context;
    const path = getSourcePath({ cwd, filename, sourceRoot });
    const module = path === null ? null : matchLayer(path, compileLayers(layers));
    if (module?.layer.isolated === true && module.isEntry) return {};
    if (CONFIG_FILE.test(filename) || PACKAGE_ENTRY.test(String(path))) return {};
    return {
      Program(node) {
        const reExport = findBarrelExport(node);
        if (reExport !== undefined) context.report({ node: reExport, messageId: "noBarrelFile" });
      },
    };
  },
});
