import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { detectProject } from "../src/utils/project.ts";

const PROJECTS = join(import.meta.dirname, "../fixtures/projects");

let cwd = "";

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "tstr-project-"));
});

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
});

function detect(files: Record<string, string>) {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(join(cwd, dirname(file)), { recursive: true });
    writeFileSync(join(cwd, file), content);
  }
  return detectProject(cwd);
}

function tsconfigWithPaths(paths: object, baseUrl?: string): string {
  return JSON.stringify({ compilerOptions: { baseUrl, paths } });
}

describe("detectProject", () => {
  it("reads a Next project with shadcn and a commented tsconfig", () => {
    const { dependencies, layout } = detectProject(join(PROJECTS, "next-shadcn"));
    expect(layout).toEqual({
      sourceRoot: "src",
      aliases: { "@/": "src" },
      vendored: ["components/ui"],
      framework: "next",
    });
    expect([...dependencies]).toEqual(
      expect.arrayContaining(["next", "react", "@shadcn/lint", "babel-plugin-react-compiler", "oxlint-tsgolint"]),
    );
  });

  it("reads paths from tsconfig.app.json with a baseUrl", () => {
    const { dependencies, layout } = detectProject(join(PROJECTS, "vite-react"));
    expect(layout).toEqual({ sourceRoot: "src", aliases: { "~/": "src" } });
    expect(dependencies.has("next")).toBe(false);
  });

  it("uses the project root as the source root when @/ points there", () => {
    const { layout } = detectProject(join(PROJECTS, "no-src"));
    expect(layout).toEqual({ sourceRoot: ".", aliases: { "@/": "." }, vendored: ["components/ui"], framework: "next" });
  });

  it("leaves the defaults without config files", () => {
    const { dependencies, layout } = detectProject(join(PROJECTS, "missing"));
    expect(layout).toEqual({ sourceRoot: "." });
    expect(dependencies.size).toBe(0);
  });

  it("keeps strings that look like comments in a commented tsconfig", () => {
    const tsconfig = `{
      "$schema": "https://json.schemastore.org/tsconfig",
      /* Bundler mode,
         with aliases */
      "compilerOptions": { "paths": { "@/*": ["./app/*"] } }
    }`;
    expect(detect({ "tsconfig.json": tsconfig }).layout.aliases).toEqual({ "@/": "app" });
  });

  it("leaves the defaults for malformed or non-object config files", () => {
    const { dependencies, layout } = detect({ "tsconfig.json": "{ compilerOptions", "package.json": "null" });
    expect(layout).toEqual({ sourceRoot: "." });
    expect(dependencies.size).toBe(0);
  });

  it("reads no dependencies from null dependency lists", () => {
    const { dependencies } = detect({ "package.json": JSON.stringify({ dependencies: null, devDependencies: { vitest: "4" } }) });
    expect([...dependencies]).toEqual(["vitest"]);
  });

  it("resolves paths against the baseUrl", () => {
    expect(detect({ "tsconfig.json": tsconfigWithPaths({ "~/*": ["*"] }, "./src") }).layout.aliases).toEqual({ "~/": "src" });
  });

  it("reads only wildcard paths with a target folder", () => {
    const paths = {
      "#config": ["./config.ts"],
      "#lib*": ["./lib/*"],
      "#string/*": "./string/*",
      "#number/*": [42],
      "#file/*": ["./src/file.ts"],
      "@/*": ["./web/*"],
    };
    expect(detect({ "tsconfig.json": tsconfigWithPaths(paths) }).layout.aliases).toEqual({ "@/": "web" });
  });

  it("uses the folder @/ points to as the source root", () => {
    expect(detect({ "tsconfig.json": tsconfigWithPaths({ "@/*": ["./app/*"] }) }).layout.sourceRoot).toBe("app");
  });

  it("uses src as the source root when it exists", () => {
    expect(detect({ "src/index.ts": "" }).layout).toEqual({ sourceRoot: "src" });
  });

  it("finds the shadcn ui folder through the default alias", () => {
    const components = JSON.stringify({ aliases: { ui: "@/components/ui" } });
    expect(detect({ "components.json": components, "src/index.ts": "" }).layout.vendored).toEqual(["components/ui"]);
  });

  it("skips a shadcn ui folder outside every alias", () => {
    const components = JSON.stringify({ aliases: { ui: "#ui" } });
    expect(detect({ "components.json": components }).layout.vendored).toBeUndefined();
  });
});
