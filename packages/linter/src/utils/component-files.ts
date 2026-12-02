import { posix } from "node:path";
import { isInFolder, normalizePath } from "./folders.ts";

export const DEFAULT_COMPONENT_FOLDERS = ["components"];

interface ComponentFolders {
  componentFolders: string[];
  ignoredFolders: string[];
}

export function isComponentFile(filename: string, { componentFolders, ignoredFolders }: ComponentFolders): boolean {
  if (!filename.endsWith(".tsx") || isInFolder(filename, ignoredFolders)) return false;
  return isInFolder(filename, componentFolders);
}

export function getMainComponentName(filename: string): string {
  const [name = ""] = posix.basename(normalizePath(filename)).split(".");
  return name;
}
