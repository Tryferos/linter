import type { ConcernFolderSizeOptions } from "../rules/concern-folder-size/concern-folder-size.ts";
import type { FileKindPlacementOptions } from "../rules/file-kind-placement/file-kind-placement.ts";
import type { SharedComponentNamesOptions } from "../rules/shared-component-names/shared-component-names.ts";
import type { SingleUseFileGroupingOptions } from "../rules/single-use-file-grouping/single-use-file-grouping.ts";
import { type PresetRules, withOptions } from "../utils/preset-rules.ts";

export interface StructureOptions {
  "concern-folder-size"?: ConcernFolderSizeOptions;
  "file-kind-placement"?: FileKindPlacementOptions;
  "shared-component-names"?: SharedComponentNamesOptions;
  "single-use-file-grouping"?: SingleUseFileGroupingOptions;
}

/**
 * WHAT: Requires code to live in the folder of its kind, files with one concern to share a folder, and shared
 * components to be marked in their file name.
 *
 * WHY: A predictable layout shows where a file is, where a new one goes and who a change affects.
 */
export function structureRules(options: StructureOptions = {}): PresetRules {
  return {
    "tstr/concern-folder-size": withOptions(options["concern-folder-size"]),
    "tstr/file-kind-placement": withOptions(options["file-kind-placement"]),
    "tstr/shared-component-names": withOptions(options["shared-component-names"]),
    "tstr/single-use-file-grouping": withOptions(options["single-use-file-grouping"]),
  };
}
