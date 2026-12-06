import type { MainComponentFirstOptions } from "../rules/main-component-first/main-component-first.ts";
import type { NoInlineTypeOperatorsOptions } from "../rules/no-inline-type-operators/no-inline-type-operators.ts";
import type { PropsAboveComponentOptions } from "../rules/props-above-component/props-above-component.ts";
import { posix } from "node:path";
import { DEFAULT_ENTRIES } from "../utils/layers.ts";
import { type PresetRules, type RulesPerLinter, withLayoutOptions } from "../utils/preset-rules.ts";
import { DEFAULT_SOURCE_ROOT } from "../utils/source-files.ts";
import { type Layout, vendoredFiles } from "./layout.ts";

/** Exports Next.js reads from route files, next to the page or layout component. */
const NEXT_ROUTE_EXPORTS = [
  "metadata",
  "generateMetadata",
  "viewport",
  "generateViewport",
  "generateStaticParams",
  "generateImageMetadata",
  "generateSitemaps",
  "revalidate",
  "dynamic",
  "dynamicParams",
  "fetchCache",
  "runtime",
  "preferredRegion",
  "maxDuration",
  "experimental_ppr",
];

const NOT_REFRESHED_FILES = ["**/*.stories.*", "**/*.test.*", "**/*.spec.*"];

export interface ComponentsOptions {
  /** Folders every rule reads. Options passed for a rule override it. */
  layout?: Layout;
  /**
   * ESLint only: adds `only-export-components` from `eslint-plugin-react-refresh`. oxlint has the rule built in.
   * @default true
   */
  reactRefresh?: boolean;
  "main-component-first"?: MainComponentFirstOptions;
  "no-inline-type-operators"?: NoInlineTypeOperatorsOptions;
  "props-above-component"?: PropsAboveComponentOptions;
}

/**
 * WHAT: Puts a file's main component first, with its named props type directly above it, and keeps helpers small and
 * type logic out of component files, and lets files that export components export nothing else but constants. Object
 * types are declared with `type`, the only form `props-above-component` reads.
 *
 * WHY: A component file reads top to bottom: what it takes, what it renders, then the details.
 */
export function componentsRules({ layout = {}, ...options }: ComponentsOptions = {}): PresetRules {
  const folders = { componentFolders: layout.componentFolders, ignoredFolders: layout.vendored };
  return {
    "tstr/main-component-first": withLayoutOptions(folders, options["main-component-first"]),
    "tstr/no-inline-type-operators": withLayoutOptions(folders, options["no-inline-type-operators"]),
    "tstr/props-above-component": withLayoutOptions(folders, options["props-above-component"]),
  };
}

export const typeAliasRules: RulesPerLinter = {
  oxlint: { "typescript/consistent-type-definitions": ["error", "type"] },
  eslint: { "@typescript-eslint/consistent-type-definitions": ["error", "type"] },
};

/** oxlint only: the automatic JSX runtime imports React by itself. ESLint has no such rule on by default. */
export const jsxRuntimeRules: PresetRules = {
  "react/react-in-jsx-scope": "off",
};

/**
 * Options for `only-export-components`, which keeps Fast Refresh working: a file that exports anything but components
 * reloads the page instead of the component. Constants and the exports a framework reads from route files are allowed.
 */
export function onlyExportComponentsEntry({ framework }: Layout = {}): [
  "error",
  { allowConstantExport: boolean; allowExportNames: string[] },
] {
  return ["error", { allowConstantExport: true, allowExportNames: framework === "next" ? NEXT_ROUTE_EXPORTS : [] }];
}

/** Entries of isolated modules and their submodules, which export a module's hooks and functions next to its components. */
function moduleEntryFiles({ sourceRoot = DEFAULT_SOURCE_ROOT, layers = [] }: Layout): string[] {
  return layers
    .filter(({ isolated }) => isolated === true)
    .flatMap(({ paths, entries = DEFAULT_ENTRIES, submodules }) =>
      paths.flatMap((path) =>
        entries.map((entry) => posix.join(sourceRoot, path, submodules === undefined ? "" : "**", `${entry}.*`)),
      ),
    );
}

/**
 * Files Fast Refresh doesn't reload, vendored ones, which follow their library's conventions, and module entries,
 * which hold a module's public API.
 */
export function notRefreshedFiles(layout: Layout = {}): string[] {
  return [...vendoredFiles(layout), ...NOT_REFRESHED_FILES, ...moduleEntryFiles(layout)];
}
