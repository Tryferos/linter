import { posix } from "node:path";
import { isInFolder, normalizePath } from "./folders.ts";
import { SCRIPT_EXTENSION, toPascalCase } from "./layers.ts";
import { stripExtensions } from "./source-files.ts";

export const DEFAULT_COMPONENT_FOLDERS = ["components"];

interface ComponentFolders {
  componentFolders: string[];
  ignoredFolders: string[];
}

export function isComponentFile(filename: string, { componentFolders, ignoredFolders }: ComponentFolders): boolean {
  if (!filename.endsWith(".tsx") || isInFolder(filename, ignoredFolders)) return false;
  return isInFolder(filename, componentFolders);
}

const SHARED_SUFFIX = /\.shared$/;
const PASCAL_CASE = /^[A-Z]/;

/**
 * The component a file is named after: `Card` for `Card.tsx` and `Card.shared.tsx`, and the whole name in PascalCase
 * for lowercase names, like `WorkoutsTab` for `workouts.tab.tsx`.
 */
export function getComponentName(filename: string): string {
  const name = stripExtensions(filename);
  if (PASCAL_CASE.test(name)) return name;
  const file = posix.basename(normalizePath(filename)).replace(SCRIPT_EXTENSION, "").replace(SHARED_SUFFIX, "");
  return toPascalCase(file);
}
