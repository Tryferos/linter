import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export type Framework = "next" | "react" | "node";

export interface ProjectInfo {
  hasTsconfig: boolean;
  framework: Framework;
  existingConfigs: string[];
}

const LINT_CONFIG_FILES = [
  "oxlint.config.ts",
  ".oxlintrc.json",
  "eslint.config.ts",
  "eslint.config.js",
  "eslint.config.mjs",
];

interface PackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

function readDependencies(cwd: string): Set<string> {
  const path = join(cwd, "package.json");
  if (!existsSync(path)) return new Set();
  const pkg: PackageJson = JSON.parse(readFileSync(path, "utf8"));
  return new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);
}

function detectFramework(dependencies: Set<string>): Framework {
  if (dependencies.has("next")) return "next";
  if (dependencies.has("react")) return "react";
  return "node";
}

export function detectProject(cwd: string): ProjectInfo {
  return {
    hasTsconfig: existsSync(join(cwd, "tsconfig.json")),
    framework: detectFramework(readDependencies(cwd)),
    existingConfigs: LINT_CONFIG_FILES.filter((file) => existsSync(join(cwd, file))),
  };
}
