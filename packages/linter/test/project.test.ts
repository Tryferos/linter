import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { detectProject } from "../src/utils/project.ts";

const PROJECTS = join(import.meta.dirname, "../fixtures/projects");

let cwd = "";

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "tstr-project-"));
});

afterEach(() => {
  vi.restoreAllMocks();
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

  it("leaves the defaults for malformed config files, and says so", () => {
    const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const { dependencies, layout } = detect({
      "tsconfig.app.json": "{ compilerOptions",
      "tsconfig.json": '{ "extends": "./missing.json" }',
      "package.json": "{ name",
    });
    expect(layout).toEqual({ sourceRoot: "." });
    expect(dependencies.size).toBe(0);
    const output = write.mock.calls.map(([message]) => String(message)).join("");
    expect(output).toContain(`can't read ${join(cwd, "tsconfig.json")}, so its settings are ignored`);
    expect(output).toContain(`can't read ${join(cwd, "package.json")}, so its settings are ignored`);
  });

  it("says nothing about missing and empty config files", () => {
    const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    expect(detect({ "tsconfig.json": "{}", "package.json": "null" }).layout).toEqual({ sourceRoot: "." });
    expect(write).not.toHaveBeenCalled();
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
      "#empty/*": [],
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

  it("resolves inherited paths from the tsconfig that declares them", () => {
    detect({
      "package.json": JSON.stringify({ workspaces: ["apps/*"] }),
      "tsconfig.base.json": tsconfigWithPaths({ "@/*": ["./apps/web/source/*"], "#shared/*": ["./shared/*"] }),
      "apps/web/tsconfig.json": JSON.stringify({ extends: "../../tsconfig.base.json" }),
    });
    const { layout } = detectProject(join(cwd, "apps/web"));
    expect(layout).toEqual({ sourceRoot: "source", aliases: { "@/": "source", "#shared/": "../../shared" } });
  });

  it("reads peer and optional dependencies", () => {
    const pkg = { peerDependencies: { react: "19" }, optionalDependencies: { next: "16" } };
    expect([...detect({ "package.json": JSON.stringify(pkg) }).dependencies]).toEqual(["react", "next"]);
  });

  it.each([
    ["package.json", { workspaces: ["apps/*"] }, {}],
    ["pnpm-workspace.yaml", {}, { "pnpm-workspace.yaml": "packages: [apps/*]" }],
  ])("reads only lint packages from the workspace root found by its %s", (_, pkg, files) => {
    const dependencies = { "babel-plugin-react-compiler": "1", react: "19" };
    const devDependencies = { "oxlint-tsgolint": "7", "typescript-eslint": "8", "@shadcn/lint": "1", "@effect/tsgo": "1", vite: "8" };
    detect({
      ...files,
      "package.json": JSON.stringify({ ...pkg, dependencies, devDependencies }),
      "apps/web/package.json": JSON.stringify({ dependencies: { next: "16" } }),
    });
    expect([...detectProject(join(cwd, "apps/web")).dependencies]).toEqual([
      "next",
      "babel-plugin-react-compiler",
      "oxlint-tsgolint",
      "typescript-eslint",
      "@shadcn/lint",
      "@effect/tsgo",
    ]);
  });

  it("reads nothing from a parent folder that is not a workspace", () => {
    detect({ "package.json": JSON.stringify({ devDependencies: { "oxlint-tsgolint": "7" } }), "web/package.json": "{}" });
    expect(detectProject(join(cwd, "web")).dependencies.size).toBe(0);
  });
});
