import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getImporters } from "../src/utils/importers.ts";

const MORE_THAN_GRAPH_AGE_MS = 6000;
const START_MS = 1_000_000;

let cwd = "";

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "tstr-importers-"));
  mkdirSync(join(cwd, "src"));
  writeFileSync(join(cwd, "src/a.ts"), "export const a = 1;");
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(cwd, { recursive: true, force: true });
});

it("sees new importers once the cached graph expires", () => {
  const now = vi.spyOn(Date, "now").mockReturnValue(START_MS);
  const query = { cwd, filename: "src/a.ts", sourceRoot: "src", aliases: undefined };
  expect(getImporters(query)).toEqual([]);

  writeFileSync(join(cwd, "src/b.ts"), 'import { a } from "@/a"; export const b = a;');
  expect(getImporters(query)).toEqual([]);

  now.mockReturnValue(START_MS + MORE_THAN_GRAPH_AGE_MS);
  expect(getImporters(query)).toEqual([join(cwd, "src/b.ts")]);
});
