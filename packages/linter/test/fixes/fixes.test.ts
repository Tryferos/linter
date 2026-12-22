import { rmSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import type { OxlintTstrOptions } from "../../src/presets/linters/oxlint/tstr.ts";
import { rules } from "../../src/rules/index.ts";
import { examples } from "./examples.ts";
import { createProject, lintProject, typecheckProject } from "./project.ts";

/** Rules that do nothing until a project gives them options. */
const options: OxlintTstrOptions = {
  layout: { kindFiles: { schemas: ["{kebab-case}.schema.ts"] } },
  maintaining: { "preferred-apis": { preferred: [{ kind: "call", calls: ["Math.random"], use: "Use `crypto.randomUUID`." }] } },
};

const dirs: string[] = [];

afterAll(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function create(files: Record<string, string>): string {
  const dir = createProject(files);
  dirs.push(dir);
  return dir;
}

it("has an example of the fix for every rule", () => {
  const covered = new Set(examples.map(({ rule }) => rule));
  expect(Object.keys(rules).filter((rule) => ![...covered].some((name) => name === rule))).toEqual([]);
});

describe.concurrent.each(examples)("$rule", ({ rule, shared = {}, before, after }) => {
  it("reports the code before the fix", async () => {
    const files = { ...shared, ...before };
    const diagnostics = await lintProject(create(files), Object.keys(files), options);
    expect(diagnostics.map(({ code }) => code)).toContain(`tstr(${rule})`);
  });

  it("accepts the fix in the compiler and in every other rule", async () => {
    const files = { ...shared, ...after };
    const dir = create(files);
    const [diagnostics, compilerErrors] = await Promise.all([
      lintProject(dir, Object.keys(files), options),
      typecheckProject(dir),
    ]);
    expect(diagnostics, JSON.stringify(diagnostics, null, 2)).toEqual([]);
    expect(compilerErrors).toBe("");
  });
});
