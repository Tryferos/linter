import type { ESLint } from "eslint";
import { plugin } from "../../../index.ts";

/**
 * Rules are authored against typescript-eslint's types, which ESLint's own `Plugin` type doesn't accept
 * even though the runtime shape is identical, so we narrow with a runtime check instead of a cast.
 */
function isEslintPlugin(value: unknown): value is ESLint.Plugin {
  return typeof value === "object" && value !== null && "rules" in value;
}

if (!isEslintPlugin(plugin)) throw new TypeError("@tstr/linter plugin is malformed");

export const tstrPlugin: ESLint.Plugin = plugin;
