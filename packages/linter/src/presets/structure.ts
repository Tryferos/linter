import type { ConcernFolderSizeOptions } from "../rules/concern-folder-size/concern-folder-size.ts";
import type { FileKindPlacementOptions } from "../rules/file-kind-placement/file-kind-placement.ts";
import type { NoAnonymousDefaultExportOptions } from "../rules/no-anonymous-default-export/no-anonymous-default-export.ts";
import type { NoHookImportsOptions } from "../rules/no-hook-imports/no-hook-imports.ts";
import type { NoImportCycleOptions } from "../rules/no-import-cycle/no-import-cycle.ts";
import type { NoBarrelFileOptions } from "../rules/no-barrel-file/no-barrel-file.ts";
import type { KindFileNamesOptions } from "../rules/kind-file-names/kind-file-names.ts";
import type { ModuleBoundariesOptions } from "../rules/module-boundaries/module-boundaries.ts";
import type { SharedComponentNamesOptions } from "../rules/shared-component-names/shared-component-names.ts";
import type { TypePlacementOptions } from "../rules/type-placement/type-placement.ts";
import type { SingleUseFileGroupingOptions } from "../rules/single-use-file-grouping/single-use-file-grouping.ts";
import { type PresetRules, withLayoutOptions, withOptions } from "../utils/preset-rules.ts";
import type { Layout } from "./layout.ts";

const ALWAYS_SHARED_FOLDERS = ["components/shared"];

export interface StructureOptions {
  /** Folders every rule reads. Options passed for a rule override it. */
  layout?: Layout;
  "concern-folder-size"?: ConcernFolderSizeOptions;
  "file-kind-placement"?: FileKindPlacementOptions;
  "kind-file-names"?: KindFileNamesOptions;
  "module-boundaries"?: ModuleBoundariesOptions;
  "no-barrel-file"?: NoBarrelFileOptions;
  "no-anonymous-default-export"?: NoAnonymousDefaultExportOptions;
  "no-hook-imports"?: NoHookImportsOptions;
  "no-import-cycle"?: NoImportCycleOptions;
  "shared-component-names"?: SharedComponentNamesOptions;
  "single-use-file-grouping"?: SingleUseFileGroupingOptions;
  "type-placement"?: TypePlacementOptions;
}

/**
 * WHAT: Requires code to live in the folder of its kind, types to live in `types/` folders, files in kind folders to follow their name patterns, files with one concern to share a folder, shared
 * components to be marked in their file name, imports to respect layers and feature entries and never lead back,
 * re-exports to stay in feature entries, `lib` and `data` files to import no hooks, and default exports to be named.
 *
 * WHY: A predictable layout shows where a file is, where a new one goes and who a change affects.
 */
export function structureRules({ layout = {}, ...options }: StructureOptions = {}): PresetRules {
  const { sourceRoot, aliases, componentFolders, kinds, kindFolders, kindFiles, vendored, layers } = layout;
  const sharedIgnoredFolders = vendored === undefined ? undefined : [...vendored, ...ALWAYS_SHARED_FOLDERS];
  return {
    "tstr/concern-folder-size": withLayoutOptions({ sourceRoot, kindFolders }, options["concern-folder-size"]),
    "tstr/file-kind-placement": withLayoutOptions({ sourceRoot, folders: kinds }, options["file-kind-placement"]),
    "tstr/kind-file-names": withLayoutOptions(
      { sourceRoot, kindFiles, ignoredFolders: vendored },
      options["kind-file-names"],
    ),
    "tstr/module-boundaries": withLayoutOptions({ sourceRoot, aliases, layers }, options["module-boundaries"]),
    "tstr/no-barrel-file": withLayoutOptions({ sourceRoot, layers }, options["no-barrel-file"]),
    "tstr/no-anonymous-default-export": withOptions(options["no-anonymous-default-export"]),
    "tstr/no-hook-imports": withLayoutOptions({ sourceRoot, aliases, folders: kinds }, options["no-hook-imports"]),
    "tstr/no-import-cycle": withLayoutOptions({ sourceRoot, aliases }, options["no-import-cycle"]),
    "tstr/shared-component-names": withLayoutOptions(
      { sourceRoot, aliases, componentFolders, ignoredFolders: sharedIgnoredFolders },
      options["shared-component-names"],
    ),
    "tstr/single-use-file-grouping": withLayoutOptions(
      { sourceRoot, aliases, kindFolders, ignoredFolders: vendored },
      options["single-use-file-grouping"],
    ),
    "tstr/type-placement": withLayoutOptions({ sourceRoot, ignoredFolders: vendored }, options["type-placement"]),
  };
}
