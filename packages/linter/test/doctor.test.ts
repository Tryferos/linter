import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { diagnose } from "../src/cli/doctor.ts";

const strictest = { strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, noImplicitReturns: true };

let cwd = "";

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "tstr-doctor-"));
});

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
});

function write(files: Record<string, object | string>): void {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(join(cwd, dirname(file)), { recursive: true });
    writeFileSync(join(cwd, file), typeof content === "string" ? content : JSON.stringify(content));
  }
}

it("finds no problems in a complete project", () => {
  write({
    "package.json": { devDependencies: { "oxlint-tsgolint": "7" } },
    "tsconfig.json": { compilerOptions: strictest },
    "oxlint.config.ts": "",
  });
  const { lines, hasProblems } = diagnose(cwd);
  expect(hasProblems).toBe(false);
  expect(lines).toEqual(
    expect.arrayContaining(["Presets of tstr() in oxlint", "  ✔ strictTypes", "  - components: not needed here", "  - naming: only with `style: true`", "  ✔ all on"]),
  );
});

it("names the packages and compiler options that are missing", () => {
  write({ "package.json": { dependencies: { react: "19" } }, "tsconfig.json": { compilerOptions: { ...strictest, strict: false } } });
  const { lines, hasProblems } = diagnose(cwd);
  expect(hasProblems).toBe(true);
  expect(lines).toContain("  ✘ strictTypes: install oxlint-tsgolint");
  expect(lines).toContain("  ✘ reactEffects: install eslint-plugin-react-you-might-not-need-an-effect");
  expect(lines).toContain("  ✘ strict is off: `null` and implicit `any` go unchecked");
  expect(lines.filter((line) => line.includes("is off"))).toHaveLength(1);
});

it("reads inherited compiler options and the workspace root", () => {
  write({
    "package.json": { workspaces: ["web"], devDependencies: { "typescript-eslint": "8" } },
    "tsconfig.base.json": { compilerOptions: strictest },
    "web/package.json": {},
    "web/tsconfig.json": { extends: "../tsconfig.base.json" },
    "web/eslint.config.mjs": "",
  });
  const { lines } = diagnose(join(cwd, "web"));
  expect(lines).toEqual(
    expect.arrayContaining([`  lint packages also read from: ${cwd}`, "Presets of tstr() in eslint", "  ✔ strictTypes", "  ✔ all on"]),
  );
});

it("reports a missing tsconfig", () => {
  expect(diagnose(cwd)).toMatchObject({ hasProblems: true });
  expect(diagnose(cwd).lines).toContain("  ✘ no tsconfig.json, so type-aware rules can't run");
});
