const GLOB_TOKEN = /\*\*\/|\*\*|\*|\?|\{([^}]*)\}|[.+^$()|[\]\\]/g;

function translateToken(token: string, alternatives: string | undefined): string {
  if (token === "**/") return "(?:.*/)?";
  if (token === "**") return ".*";
  if (token === "*") return "[^/]*";
  if (token === "?") return "[^/]";
  if (alternatives !== undefined) return `(?:${alternatives.split(",").map(escapeRegExp).join("|")})`;
  return `\\${token}`;
}

export function escapeRegExp(text: string): string {
  return text.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Supports `**`, `*`, `?` and `{a,b}`. */
export function globToRegExp(glob: string): RegExp {
  return new RegExp(`^${glob.replaceAll(GLOB_TOKEN, translateToken)}$`);
}

export function matchesAnyGlob(path: string, globs: string[]): boolean {
  return globs.some((glob) => globToRegExp(glob).test(path));
}

export const globsSchema = { type: "array", items: { type: "string", minLength: 1 }, uniqueItems: true } as const;
