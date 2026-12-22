import { existsSync } from "node:fs";
import { join } from "node:path";
import { STYLE_PRESETS } from "../presets/bug-rules.ts";
import { type Linter, PRESET_ORDER, resolveTstr, type ResolvedTstr } from "../presets/tstr.ts";
import { findWorkspaceRoot, readTsconfig } from "../utils/project.ts";

export type Report = {
  lines: string[];
  hasProblems: boolean;
};

const CONFIG_EXTENSIONS = ["ts", "mts", "js", "mjs"];
const TSCONFIG_FILES = ["tsconfig.app.json", "tsconfig.json"];

/** Compiler options the rules rely on, and what gets past the compiler without them. */
const COMPILER_OPTIONS = {
  strict: "`null` and implicit `any` go unchecked",
  noUncheckedIndexedAccess: "`items[0]` is typed as if it always exists",
  exactOptionalPropertyTypes: "an optional property also accepts `undefined`",
  noImplicitReturns: "a branch can forget to return",
} as const;

function hasConfig(cwd: string, linter: Linter): boolean {
  return CONFIG_EXTENSIONS.some((extension) => existsSync(join(cwd, `${linter}.config.${extension}`)));
}

function detectLinters(cwd: string): Linter[] {
  const configured = (["oxlint", "eslint"] as const).filter((linter) => hasConfig(cwd, linter));
  return configured.length > 0 ? configured : ["oxlint"];
}

function describePresets(linter: Linter, { presets, skipped }: ResolvedTstr): string[] {
  const missingByName = new Map(skipped.map(({ name, missing }) => [name, missing]));
  const lines = PRESET_ORDER.map((name) => {
    if (presets.includes(name)) return `  ✔ ${name}`;
    if (STYLE_PRESETS.has(name)) return `  - ${name}: only with \`style: true\``;
    const missing = missingByName.get(name);
    return missing === undefined ? `  - ${name}: not needed here` : `  ✘ ${name}: install ${missing.join(", ")}`;
  });
  return [`Presets of tstr() in ${linter}`, ...lines];
}

function describeCompiler(cwd: string): Report {
  const file = TSCONFIG_FILES.find((name) => existsSync(join(cwd, name)));
  if (file === undefined) return { lines: ["  ✘ no tsconfig.json, so type-aware rules can't run"], hasProblems: true };
  const compilerOptions = readTsconfig(join(cwd, file))?.compilerOptions;
  const off = Object.entries(COMPILER_OPTIONS).filter(
    ([option]) => new Map(Object.entries(compilerOptions ?? {})).get(option) !== true,
  );
  const lines = off.map(([option, consequence]) => `  ✘ ${option} is off: ${consequence}`);
  return { lines: [`Compiler options in ${file}`, ...(off.length > 0 ? lines : ["  ✔ all on"])], hasProblems: off.length > 0 };
}

/** What `tstr()` finds in a project: the presets it turns on, the ones it can't, and the compiler options they need. */
export function diagnose(cwd: string): Report {
  const linters = detectLinters(cwd).map((linter) => ({ linter, resolved: resolveTstr(linter, { cwd }) }));
  const compiler = describeCompiler(cwd);
  const [first] = linters;
  const workspaceRoot = findWorkspaceRoot(cwd);
  const project = [
    "Project",
    `  source root: ${first?.resolved.context.layout.sourceRoot ?? "src"}`,
    ...(workspaceRoot === undefined ? [] : [`  lint packages also read from: ${workspaceRoot}`]),
  ];
  const presets = linters.flatMap(({ linter, resolved }) => ["", ...describePresets(linter, resolved)]);
  return {
    lines: [...project, ...presets, "", ...compiler.lines],
    hasProblems: compiler.hasProblems || linters.some(({ resolved }) => resolved.skipped.length > 0),
  };
}
