export const allowedFilesSchema = { type: "array", items: { type: "string" }, minItems: 1, uniqueItems: true } as const;

export function isAllowedFile(filename: string, allowedFiles: string[] | undefined): boolean {
  const normalized = filename.replaceAll("\\", "/");
  return allowedFiles?.some((file) => normalized === file || normalized.endsWith(`/${file}`)) ?? false;
}

export function formatAllowedFiles(allowedFiles: string[]): string {
  return allowedFiles.map((file) => `\`${file}\``).join(", ");
}
