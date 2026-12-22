import { defineConfig } from "oxlint";
import { tstr } from "@tstr/linter/oxlint";
import { notAnApp, syntaxTrees, testHelpers } from "./lint/this-package.ts";

export default defineConfig(
  tstr({
    style: true,
    ignorePatterns: ["fixtures/**"],
    components: false,
    naming: false,
    structure: false,
    tests: { "no-hollow-tests": { assertions: ["expect*", "lintStrictly"] } },
    extends: [notAnApp, syntaxTrees, testHelpers],
  }),
);
