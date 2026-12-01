import { basename } from "node:path";
import { AST_NODE_TYPES } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { getPropertyKeyName } from "../../utils/static-name.ts";

const DEFAULT_CONFIG_FILES = [
  "oxlint.config.ts",
  "oxlint.config.mts",
  "oxlint.config.js",
  "oxlint.config.mjs",
  "eslint.config.ts",
  "eslint.config.mts",
  "eslint.config.js",
  "eslint.config.mjs",
];

type Options = [{ configFiles?: string[] }];
type MessageIds = "inlineRules";

export const rootConfigWithoutRules = createRule<Options, MessageIds>({
  name: "root-config-without-rules",
  meta: {
    type: "suggestion",
    docs: {
      category: "meta",
      description: "Disallow inline rules in the root lint config; group rules in intent-named files and extend them.",
    },
    messages: {
      inlineRules:
        "Don't declare rules inline in the root lint config. Move them to an intent-named file (e.g. `lint/react-performance.ts`) and add it to `extends`.",
    },
    schema: [
      {
        type: "object",
        properties: { configFiles: { type: "array", items: { type: "string" }, uniqueItems: true } },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ configFiles: DEFAULT_CONFIG_FILES }],
  create(context, [{ configFiles = DEFAULT_CONFIG_FILES }]) {
    if (!configFiles.includes(basename(context.filename))) return {};
    return {
      Property(node) {
        if (getPropertyKeyName(node) !== "rules") return;
        if (node.value.type !== AST_NODE_TYPES.ObjectExpression) return;
        const hasInlineRule = node.value.properties.some((entry) => entry.type === AST_NODE_TYPES.Property);
        if (!hasInlineRule) return;
        context.report({ node, messageId: "inlineRules" });
      },
    };
  },
});
