import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { reportSkipped, resolveTstr } from "../src/presets/tstr.ts";

let cwd = "";

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "tstr-skipped-"));
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(cwd, { recursive: true, force: true });
});

function install(...packages: string[]): void {
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ dependencies: Object.fromEntries(packages.map((name) => [name, "1"])) }));
}

it("lists the presets that only lack a package with rules", () => {
  install("react");
  expect(resolveTstr("oxlint", { cwd }).skipped).toEqual([
    { name: "strictTypes", missing: ["oxlint-tsgolint"] },
    { name: "reactEffects", missing: ["eslint-plugin-react-you-might-not-need-an-effect"] },
  ]);
});

it("leaves out presets for a framework the project doesn't use", () => {
  install("oxlint-tsgolint");
  expect(resolveTstr("oxlint", { cwd }).skipped).toEqual([]);
});

it("leaves out presets that the options turn on or off", () => {
  install();
  expect(resolveTstr("oxlint", { cwd, strictTypes: false }).skipped).toEqual([]);
  expect(resolveTstr("oxlint", { cwd, strictTypes: true }).skipped).toEqual([]);
});

it("says each skipped preset once on stderr", () => {
  const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
  const skipped = [{ name: "strictTypes" as const, missing: ["first-package", "second-package"] }];
  reportSkipped(skipped);
  reportSkipped(skipped);
  expect(write.mock.calls).toEqual([
    ["@tstr/linter: `strictTypes` is off. Install first-package, second-package, or pass `strictTypes: false`.\n"],
  ]);
});

/** Reported once per process, so each linter gets a new one. */
function readNotices(linter: "eslint" | "oxlint"): string {
  const url = pathToFileURL(join(import.meta.dirname, `../src/presets/linters/${linter}/tstr.ts`)).href;
  const script = `import(${JSON.stringify(url)}).then(({ tstr }) => tstr({ cwd: ${JSON.stringify(cwd)} }))`;
  return spawnSync(process.execPath, ["-e", script], { encoding: "utf8" }).stderr;
}

it.each([
  ["oxlint", "Install oxlint-tsgolint"],
  ["eslint", "Install typescript-eslint"],
] as const)("reports skipped presets and style rules from the %s config", (linter, notice) => {
  install("react");
  const notices = readNotices(linter);
  expect(notices).toContain(notice);
  expect(notices).toContain("Pass `style: true`");
}, 30_000);
