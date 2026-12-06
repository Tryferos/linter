import { createRequire } from "node:module";
import type { ESLint, Linter } from "eslint";
import tseslint from "typescript-eslint";
import {
  type ComponentsOptions,
  componentsRules,
  notRefreshedFiles,
  onlyExportComponentsEntry,
  typeAliasRules,
} from "../../components.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { ComponentsOptions };

const require = createRequire(import.meta.url);

function isPlugin(value: unknown): value is ESLint.Plugin {
  return typeof value === "object" && value !== null && "rules" in value;
}

/** Loaded only when its rule is on, so `eslint-plugin-react-refresh` only has to be installed then. */
function reactRefreshPlugin(): ESLint.Plugin {
  const loaded: unknown = require("eslint-plugin-react-refresh");
  const plugin = typeof loaded === "object" && loaded !== null && "default" in loaded ? loaded.default : loaded;
  if (!isPlugin(plugin)) throw new TypeError("eslint-plugin-react-refresh has no rules");
  return plugin;
}

function reactRefresh(options: ComponentsOptions | undefined): Linter.Config[] {
  return [
    {
      name: "tstr/components/react-refresh",
      plugins: { "react-refresh": reactRefreshPlugin() },
      rules: { "react-refresh/only-export-components": onlyExportComponentsEntry(options?.layout) },
    },
    {
      name: "tstr/components/not-refreshed",
      files: notRefreshedFiles(options?.layout),
      rules: { "react-refresh/only-export-components": "off" },
    },
  ];
}

export function components(options?: ComponentsOptions): Linter.Config[] {
  return [
    {
      name: "tstr/components",
      plugins: { tstr: tstrPlugin, "@typescript-eslint": tseslint.plugin },
      rules: { ...componentsRules(options), ...typeAliasRules.eslint },
    },
    ...(options?.reactRefresh === false ? [] : reactRefresh(options)),
  ];
}

export default components;
