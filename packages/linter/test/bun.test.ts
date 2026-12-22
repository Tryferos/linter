import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { tstr } from "../src/presets/linters/bun/tstr.ts";
import { tstr as oxlint } from "../src/presets/linters/oxlint/tstr.ts";

const source = join(import.meta.dirname, "../src");
const cwd = join(import.meta.dirname, "../fixtures/projects/next-shadcn");

it("keeps the Oxlint-only rule out of both Bun presets and vendored overrides", () => {
  const rule = "typescript/no-unsafe-class-instance-assignment";
  const config = tstr({ cwd });
  expect(config).toMatchObject({ options: { typeAware: true }, ignorePatterns: ["next-env.d.ts", "convex/_generated/**"] });
  expect(JSON.stringify(config)).not.toContain(rule);
  expect(oxlint({ cwd }).extends).toContainEqual(expect.objectContaining({
    rules: expect.objectContaining({ [rule]: "error" }),
  }));
  expect(tstr({ cwd, strictTypes: false })).toEqual(oxlint({ cwd, strictTypes: false }));
});

it("runs custom and type-aware rules in Bun without Oxlint", () => {
  const dir = mkdtempSync(join(tmpdir(), "tstr-bun-"));
  try {
    const plugin = join(dir, "node_modules/@tstr/linter");
    mkdirSync(plugin, { recursive: true });
    writeFileSync(join(plugin, "package.json"), JSON.stringify({ name: "@tstr/linter", type: "module", main: "index.js" }));
    writeFileSync(join(plugin, "index.js"), `export { default } from ${JSON.stringify(join(source, "index.ts"))};`);
    writeFileSync(join(dir, "package.json"), "{}");
    writeFileSync(join(dir, "tsconfig.json"), '{"compilerOptions":{"strict":true}}');
    writeFileSync(join(dir, "oxlint.config.ts"), `
      import { tstr } from ${JSON.stringify(join(source, "presets/linters/bun/tstr.ts"))};
      export default tstr({ style: true });
    `);
    const file = join(dir, "example.ts");
    const lint = () => spawnSync("bun", ["lint", "--no-script", "example.ts"], { cwd: dir, encoding: "utf8" });
    writeFileSync(file, 'export const name: string = JSON.parse("null"); if (name === "") throw new Error();');
    const invalid = lint();
    const output = invalid.stdout + invalid.stderr;
    expect(invalid.status, output).toBe(1);
    expect(output).toContain("tstr(named-conditions)");
    expect(output).toContain("typescript(no-unsafe-assignment)");
    writeFileSync(file, 'export const name = "example";');
    const valid = lint();
    expect(valid.status, valid.stdout + valid.stderr).toBe(0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
