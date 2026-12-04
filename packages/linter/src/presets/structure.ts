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

export function structureRules(options: StructureOptions = {}): PresetRules {
  return {
    "tstr/concern-folder-size": withOptions(options["concern-folder-size"]),
    "tstr/file-kind-placement": withOptions(options["file-kind-placement"]),
    "tstr/shared-component-names": withOptions(options["shared-component-names"]),
    "tstr/single-use-file-grouping": withOptions(options["single-use-file-grouping"]),
  };
}
