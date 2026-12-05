import { createRequire } from "node:module";
import type { ESLint, Linter } from "eslint";
import { type DesignSystemOptions, designSystemRules } from "../../design-system.ts";
import { tstrPlugin } from "./tstr-plugin.ts";

export type { DesignSystemOptions };

const require = createRequire(import.meta.url);

function hasPlugin(value: unknown): value is { plugin: ESLint.Plugin } {
  return typeof value === "object" && value !== null && "plugin" in value;
}

/** Loaded only when its rules are on, so `@shadcn/lint` only has to be installed then. */
function shadcnPlugin(): ESLint.Plugin {
  const loaded: unknown = require("@shadcn/lint");
  if (!hasPlugin(loaded)) throw new TypeError("@shadcn/lint has no plugin export");
  return loaded.plugin;
}

export function designSystem(options?: DesignSystemOptions): Linter.Config[] {
  const shadcn = options?.shadcn ?? true;
  return [
    {
      name: "tstr/design-system",
      plugins: shadcn ? { shadcn: shadcnPlugin(), tstr: tstrPlugin } : { tstr: tstrPlugin },
      rules: designSystemRules(options),
    },
  ];
}

export default designSystem;
