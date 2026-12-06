import type { Framework } from "../rules/no-default-export/no-default-export.ts";
import type { FileKindPlacementOptions } from "../rules/file-kind-placement/file-kind-placement.ts";
import type { Aliases } from "../utils/importers.ts";
import type { Layer } from "../utils/layers.ts";

export type { Layer };

/** Where a project keeps its code. Pass it to the presets so every rule reads the same folders. */
export type Layout = {
  /**
   * Folder with the code, relative to where the linter runs.
   * @default "src"
   */
  sourceRoot?: string;
  /**
   * Import prefixes mapped to folders, like `paths` in `tsconfig.json`.
   * @default `@/` points to `sourceRoot`
   */
  aliases?: Aliases;
  /**
   * Folders whose `.tsx` files hold components.
   * @default ["components"]
   */
  componentFolders?: string[];
  /** Folder name for each kind in `file-kind-placement`. */
  kinds?: FileKindPlacementOptions["folders"];
  /**
   * Folders that group files by kind.
   * @default ["actions", "components", "data", "errors", "hooks", "lib", "middleware", "models", "parsers", "providers", "queries", "schemas", "shared", "stores", "tables", "types", "ui", "utils"]
   */
  kindFolders?: string[];
  /** File name patterns for each kind folder, for `kind-file-names`, like `{ models: ["{kebab-case}.model.ts"] }`. */
  kindFiles?: Record<string, string[]>;
  /**
   * Folders and files of code that follows another project's conventions, such as shadcn components. The layout's
   * rules skip them, and `vendored()` turns whole presets off for them.
   * @default ["components/ui"]
   */
  vendored?: string[];
  /** Layers for `module-boundaries`, from the bottom up. */
  layers?: Layer[];
  /** Framework whose files are loaded by their default export, for `no-default-export`. */
  framework?: Framework;
};

export function defineLayout(layout: Layout): Layout {
  return layout;
}

/** Globs that match the vendored folders and files anywhere in the project. */
export function vendoredFiles({ vendored = ["components/ui"] }: Layout): string[] {
  return vendored.flatMap((entry) => [`**/${entry}`, `**/${entry}/**`]);
}

/** Rules that catch bugs rather than style, so `vendored()` leaves them on even in vendored files. */
export const VENDORED_KEPT_RULES = [
  "no-unused-vars",
  "@typescript-eslint/no-unused-vars",
  "shadcn/no-unknown-classes",
  "tstr/module-boundaries",
  "eqeqeq",
  "react/button-has-type",
  "@eslint-react/dom-no-missing-button-type",
  "tstr/no-side-effect-imports",
];
