import { normalizePath } from "./folders.ts";

const MODEL_PATH = /(?:^|\/)models\/(?:[a-z0-9-]+\/)?([a-z0-9-]+)\.model(?:\.ts)?$/;

export function getModelFileName(path: string): string | null {
  return MODEL_PATH.exec(normalizePath(path))?.[1] ?? null;
}
