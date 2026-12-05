import type { ConcernFolderSizeOptions } from "../rules/concern-folder-size/concern-folder-size.ts";
import type { FileKindPlacementOptions } from "../rules/file-kind-placement/file-kind-placement.ts";
import type { ModuleBoundariesOptions } from "../rules/module-boundaries/module-boundaries.ts";
import type { SharedComponentNamesOptions } from "../rules/shared-component-names/shared-component-names.ts";
import type { SingleUseFileGroupingOptions } from "../rules/single-use-file-grouping/single-use-file-grouping.ts";
import { type PresetRules, withOptions } from "../utils/preset-rules.ts";

export interface StructureOptions {
  "concern-folder-size"?: ConcernFolderSizeOptions;
  "file-kind-placement"?: FileKindPlacementOptions;
  "module-boundaries"?: ModuleBoundariesOptions;
  "shared-component-names"?: SharedComponentNamesOptions;
  "single-use-file-grouping"?: SingleUseFileGroupingOptions;
}

/**
 * WHAT: Requires code to live in the folder of its kind, files with one concern to share a folder, shared
 * components to be marked in their file name, and imports to respect layers and feature entries.
 *
 * WHY: A predictable layout shows where a file is, where a new one goes and who a change affects.
 */
export function structureRules(options: StructureOptions = {}): PresetRules {
  return {
    "tstr/concern-folder-size": withOptions(options["concern-folder-size"]),
    "tstr/file-kind-placement": withOptions(options["file-kind-placement"]),
    "tstr/module-boundaries": withOptions(options["module-boundaries"]),
    "tstr/shared-component-names": withOptions(options["shared-component-names"]),
    "tstr/single-use-file-grouping": withOptions(options["single-use-file-grouping"]),
  };
}
