import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ESLint, type Linter } from "eslint";
import type { OxlintConfig } from "oxlint";
import { afterEach, describe, expect, it } from "vitest";
import { tstr as eslintTstr } from "../src/presets/linters/eslint/tstr.ts";
import { tstr as oxlintTstr } from "../src/presets/linters/oxlint/tstr.ts";
import { type Diagnostic, parseOxlintReport } from "./oxlint-report.ts";

const PACKAGE_ROOT = join(import.meta.dirname, "..");
const PROJECTS = join(PACKAGE_ROOT, "fixtures/projects");
const TSTR_SOURCE = join(PACKAGE_ROOT, "src/index.ts");
const OXLINT_BIN = join(dirname(createRequire(import.meta.url).resolve("oxlint/package.json")), "bin/oxlint");

const project = (name: string) => join(PROJECTS, name);

function jsPluginsOf(config: OxlintConfig): string[] {
  return (config.extends ?? [])
    .flatMap((preset) => (typeof preset === "string" ? [] : (preset.jsPlugins ?? [])))
    .map((plugin) => (typeof plugin === "string" ? plugin : plugin.specifier));
}

function rulesOf(config: OxlintConfig): Record<string, unknown> {
  const entries = (config.extends ?? []).flatMap((preset) => (typeof preset === "string" ? [] : Object.entries(preset.rules ?? {})));
  return Object.fromEntries(entries);
}

function vendoredOverride(config: OxlintConfig) {
  const last = config.extends?.findLast((preset) => typeof preset !== "string" && preset.overrides !== undefined);
  return typeof last === "string" ? undefined : last?.overrides?.[0];
}

function codesIn(diagnostics: Diagnostic[], file: string) {
  return diagnostics.filter(({ filename }) => filename === file).map(({ code }) => code);
}

function nextRules(config: Linter.Config[]) {
  return config.find(({ name }) => name === "tstr/next")?.rules;
}

describe("oxlint tstr", () => {
  it("sets up a Next project with shadcn from its config files", () => {
    const config = oxlintTstr({ cwd: project("next-shadcn"), style: true });
    expect(config.plugins).toEqual(["typescript", "import", "unicorn", "react", "jsx-a11y", "nextjs"]);
    expect(config.ignorePatterns).toEqual(["next-env.d.ts", "convex/_generated/**"]);
    expect(config.options).toEqual({ reportUnusedDisableDirectives: "error", typeAware: true });
    expect(config.categories).toEqual({ correctness: "error", suspicious: "error" });
    expect(jsPluginsOf(config)).toContain("@shadcn/lint");
    expect(vendoredOverride(config)?.files).toEqual(["**/components/ui", "**/components/ui/**"]);
    expect(vendoredOverride(config)?.rules).toMatchObject({ "jsx-a11y/anchor-has-content": "off" });
  });

  it("allows index keys in vendored files but keeps explicit-behavior bug rules", () => {
    const rules = vendoredOverride(oxlintTstr({ cwd: project("next-shadcn"), style: true }))?.rules ?? {};
    expect(rules).toHaveProperty("react/no-array-index-key", "off");
    expect(rules).not.toHaveProperty("eqeqeq");
    expect(rules).not.toHaveProperty("react/button-has-type");
    expect(rules).not.toHaveProperty("tstr/no-side-effect-imports");
  });

  it("leaves out presets whose packages a Vite project lacks", () => {
    const config = oxlintTstr({ cwd: project("vite-react"), style: true });
    expect(config.plugins).not.toContain("nextjs");
    expect(config.options).not.toHaveProperty("typeAware");
    expect(jsPluginsOf(config)).not.toContain("@shadcn/lint");
    expect(rulesOf(config)).toHaveProperty("tstr/classes-to-component");
    expect(rulesOf(config)).not.toHaveProperty("shadcn/no-restyle");
    expect(config.ignorePatterns).toEqual([]);
  });

  it("only turns off category rules of enabled plugins in vendored files", () => {
    const rules = vendoredOverride(oxlintTstr({ cwd: project("missing"), style: true }))?.rules ?? {};
    expect(rules).toHaveProperty("no-shadow", "off");
    expect(rules).not.toHaveProperty("react/set-state-in-effect");
  });

  it("adds Effect's strict preset, type-aware, when the project depends on effect", () => {
    const config = oxlintTstr({ cwd: project("effect"), style: true });
    expect(config.options).toHaveProperty("typeAware", true);
    expect(rulesOf(config)).toMatchObject({ "effecttsgo/floating-effect": "error", "effecttsgo/lazy-effect": "error" });
    expect(rulesOf(oxlintTstr({ cwd: project("effect"), style: true, effect: false }))).not.toHaveProperty("effecttsgo/floating-effect");
    expect(rulesOf(oxlintTstr({ cwd: project("vite-react"), style: true }))).not.toHaveProperty("effecttsgo/floating-effect");
    expect(rulesOf(oxlintTstr({ cwd: project("vite-react"), style: true, effect: true }))).toHaveProperty("effecttsgo/floating-effect");
  });

  it("leaves out Effect's preset when @effect/tsgo is not installed", () => {
    const cwd = mkdtempSync(join(tmpdir(), "tstr-effect-"));
    try {
      writeFileSync(join(cwd, "package.json"), JSON.stringify({ dependencies: { effect: "4.1.5" } }));
      const config = oxlintTstr({ cwd });
      expect(rulesOf(config)).not.toHaveProperty("effecttsgo/floating-effect");
      expect(config.options).not.toHaveProperty("typeAware");
    } finally {
      rmSync(cwd, { recursive: true });
    }
  });

  it("lets options turn presets on and off, and win over the layout it reads", () => {
    const config = oxlintTstr({
      cwd: project("vite-react"), style: true,
      designSystem: { shadcn: true, "no-restyle": { allow: ["layout"] } },
      structure: false,
      layout: { vendored: ["ui"] },
      ignorePatterns: ["dist/**"],
      categories: { suspicious: "off" },
    });
    const rules = rulesOf(config);
    expect(rules).toMatchObject({ "shadcn/no-restyle": ["error", { allow: ["layout"] }] });
    expect(rules).not.toHaveProperty("tstr/module-boundaries");
    expect(vendoredOverride(config)?.files).toEqual(["**/ui", "**/ui/**"]);
    expect(config.ignorePatterns).toEqual(["dist/**"]);
    expect(config.categories).toEqual({ correctness: "error", suspicious: "off" });
  });
});

describe("oxlint tstr on example projects", () => {
  let dir = "";

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  /** Files are named, since the temporary folder is ignored by git and so by oxlint. */
  function lint(name: string, files: string[]): Diagnostic[] {
    dir = mkdtempSync(join(PACKAGE_ROOT, ".tstr-test-"));
    cpSync(project(name), dir, { recursive: true });
    const config = oxlintTstr({ cwd: dir, style: true, strictTypes: false });
    const json = JSON.stringify(config).replaceAll('"@tstr/linter"', JSON.stringify(TSTR_SOURCE));
    writeFileSync(join(dir, "oxlint.config.ts"), `export default ${json};`);
    const output = spawnSync(process.execPath, [OXLINT_BIN, "--format", "json", ...files], { cwd: dir, encoding: "utf8" });
    return parseOxlintReport(output).diagnostics;
  }

  it.each([
    ["next-shadcn", "src/app/page.tsx", "src/components/ui/button.tsx"],
    ["no-src", "app/page.tsx", "components/ui/button.tsx"],
  ])("checks app code and only bugs in vendored code in %s", (name, page, button) => {
    const diagnostics = lint(name, [page, button]);
    expect(codesIn(diagnostics, page)).toEqual(
      expect.arrayContaining(["eslint(no-magic-numbers)", "tstr(classes-to-component)"]),
    );
    expect(codesIn(diagnostics, button)).toEqual(["eslint(no-unused-vars)"]);
  });

  it("runs design-system without shadcn in a Vite project", () => {
    const codes = codesIn(lint("vite-react", ["src/App.tsx"]), "src/App.tsx");
    expect(codes).toEqual(expect.arrayContaining(["eslint(no-magic-numbers)", "tstr(classes-to-component)"]));
  });
});

describe("ESLint tstr", () => {
  it("turns on only the presets whose plugins the project declares", async () => {
    const names = (await eslintTstr({ cwd: project("next-shadcn"), style: true })).map(({ name }) => name);
    expect(names).toEqual(
      expect.arrayContaining([
        "tstr/ignores",
        "tstr/types",
        "tstr/design-system",
        "tstr/react-compiler",
        "tstr/modular-code",
        "tstr/vendored",
      ]),
    );
    expect(names).not.toContain("tstr/components");
    expect(names).not.toContain("tstr/modern-syntax");
  });

  it("reports unused disable directives as errors", async () => {
    const config = await eslintTstr({ cwd: project("next-shadcn"), style: true });
    const linterOptions = config.find(({ name }) => name === "tstr/linter-options")?.linterOptions;
    expect(linterOptions).toEqual({ reportUnusedDisableDirectives: "error" });
  });

  it("adds eslint-config-next before the presets when the project depends on it", async () => {
    const names = (await eslintTstr({ cwd: project("next-shadcn"), style: true })).map(({ name }) => name);
    expect(names.indexOf("next")).toBeLessThan(names.indexOf("tstr/types"));
    expect(names).toContain("next/core-web-vitals");
    const withoutNext = (await eslintTstr({ cwd: project("next-shadcn"), style: true, next: false })).map(({ name }) => name);
    expect(withoutNext).not.toContain("next");
  });

  it("lints with eslint-config-next and presets that load the same plugins", async () => {
    const config = await eslintTstr({ cwd: project("next-shadcn"), style: true, components: true, reactEffects: true });
    const eslint = new ESLint({ cwd: project("next-shadcn"), overrideConfigFile: true, overrideConfig: config });
    const [result] = await eslint.lintText(
      `import { useEffect } from "react";
      export function Photo() {
        useEffect(() => {});
        return <img src="/photo.png" alt="" />;
      }`,
      { filePath: "src/components/photo.tsx" },
    );
    expect(result?.messages).toContainEqual(expect.objectContaining({ ruleId: "@next/next/no-img-element", severity: 2 }));
  });

  it("skips Next's style and accessibility rules in vendored files but keeps its bug rules", async () => {
    const config = await eslintTstr({ cwd: project("next-shadcn"), style: true });
    const eslint = new ESLint({ cwd: project("next-shadcn"), overrideConfigFile: true, overrideConfig: config });
    const code = `export function Avatar({ items }: { items: string[] }) {
      return <>{items.map((item) => <img src={item} />)}</>;
    }`;
    const lint = async (filePath: string) =>
      (await eslint.lintText(code, { filePath }))[0]?.messages.map(({ ruleId }) => ruleId) ?? [];
    expect(await lint("src/features/avatar.tsx")).toEqual(
      expect.arrayContaining(["@next/next/no-img-element", "jsx-a11y/alt-text", "react/jsx-key"]),
    );
    const vendored = await lint("src/components/ui/avatar.tsx");
    expect(vendored).toContain("react/jsx-key");
    expect(vendored).not.toContain("@next/next/no-img-element");
    expect(vendored).not.toContain("jsx-a11y/alt-text");
  });

  it("turns Next's warnings into errors and its redundant rules off", async () => {
    const rules = nextRules(await eslintTstr({ cwd: project("next-shadcn"), style: true }));
    expect(rules).toMatchObject({
      "@next/next/no-img-element": "error",
      "jsx-a11y/alt-text": ["error", { elements: ["img"], img: ["Image"] }],
      "react-hooks/exhaustive-deps": "error",
      "react-hooks/incompatible-library": "off",
      "react/display-name": "off",
      "import/no-anonymous-default-export": "off",
    });
    const withoutStructure = nextRules(await eslintTstr({ cwd: project("next-shadcn"), style: true, structure: false }));
    expect(withoutStructure?.["import/no-anonymous-default-export"]).toBe("error");
  });

  it("lints an example project", async () => {
    const config = await eslintTstr({
      cwd: project("next-shadcn"), style: true,
      components: true,
      namedValues: true,
      designSystem: false,
      structure: false,
    });
    const eslint = new ESLint({ cwd: project("next-shadcn"), overrideConfigFile: true, overrideConfig: config });
    const results = await eslint.lintFiles(["src/app/page.tsx", "src/components/ui/button.tsx"]);
    const rulesIn = (file: string) =>
      results.find(({ filePath }) => filePath.endsWith(file))?.messages.map(({ ruleId }) => ruleId) ?? [];
    expect(rulesIn("page.tsx")).toContain("@typescript-eslint/no-magic-numbers");
    expect(rulesIn("button.tsx")).not.toContain("@typescript-eslint/no-magic-numbers");
  });
});
