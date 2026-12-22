import { configDefaults, defineConfig } from "vitest/config";
import baseConfig from "./vitest.config.ts";

const SPAWNING_TESTS = ["test/config-presets.test.ts", "test/tstr.test.ts", "test/fixes/fixes.test.ts", "test/cheats/cheats.test.ts"];

export default defineConfig({
  test: { ...baseConfig.test, exclude: [...configDefaults.exclude, ...SPAWNING_TESTS] },
});
