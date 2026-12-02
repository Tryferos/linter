import { join } from "node:path";

export const FIXTURE_ROOT = join(import.meta.dirname, "../fixtures/structure/src");

export function fixtureFile(path: string): string {
  return join(FIXTURE_ROOT, path);
}
