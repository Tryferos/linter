import type { OxlintConfig } from "oxlint";
import { buildConfig, type OxlintTstrOptions } from "./config.ts";
import { strictTypes } from "./strict-types.ts";

export type { TstrOptions } from "../../tstr.ts";
export type { OxlintTstrOptions };

/**
 * Every preset in one root config, set up from what the project declares: React presets when it depends on React,
 * `design-system` with Tailwind and its shadcn rules with `@shadcn/lint`, `strict-types` with `oxlint-tsgolint`, and
 * the layout from `tsconfig.json` paths and `components.json`. Vendored files only keep the rules that catch bugs.
 *
 * Use it as the whole config: `export default defineConfig(tstr())`.
 */
export function tstr(options: OxlintTstrOptions = {}): OxlintConfig {
  return buildConfig(options, strictTypes);
}

export default tstr;
