import { defineConfig } from "tsdown";

export const config = defineConfig({
  entry: ["src/index.ts"],
  format: "esm",
  platform: "node",
  clean: true,
  banner: { js: "#!/usr/bin/env node" },
});

export default config;
