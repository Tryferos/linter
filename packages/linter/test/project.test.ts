import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { detectProject } from "../src/utils/project.ts";

const PROJECTS = join(import.meta.dirname, "../fixtures/projects");

describe("detectProject", () => {
  it("reads a Next project with shadcn and a commented tsconfig", () => {
    const { dependencies, layout } = detectProject(join(PROJECTS, "next-shadcn"));
    expect(layout).toEqual({ sourceRoot: "src", aliases: { "@/": "src" }, vendored: ["components/ui"] });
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
    expect(layout).toEqual({ sourceRoot: ".", aliases: { "@/": "." }, vendored: ["components/ui"] });
  });

  it("leaves the defaults without config files", () => {
    const { dependencies, layout } = detectProject(join(PROJECTS, "missing"));
    expect(layout).toEqual({ sourceRoot: "." });
    expect(dependencies.size).toBe(0);
  });
});
