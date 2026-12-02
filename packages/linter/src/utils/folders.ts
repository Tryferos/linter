export const foldersSchema = { type: "array", items: { type: "string", minLength: 1 }, uniqueItems: true } as const;

export const DEFAULT_IGNORED_FOLDERS = ["components/ui"];

export function normalizePath(path: string): string {
  return path.replaceAll("\\", "/");
}

export function isInFolder(filename: string, folders: string[]): boolean {
  const path = `/${normalizePath(filename)}`;
  return folders.some((folder) => path.includes(`/${folder}/`));
}
