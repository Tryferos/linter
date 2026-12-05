import { basename } from "node:path";
import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { getPropertyKeyName } from "../../utils/static-name.ts";
import { getStaticPath } from "../../utils/static-path.ts";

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

export type RootConfigWithoutRulesOptions = {
  /**
   * Names of the files treated as root configs.
   * @default oxlint.config.{ts,mts,js,mjs}, eslint.config.{ts,mts,js,mjs}
   */
  configFiles?: string[];
  /**
   * More top-level config keys to report.
   * @default []
   */
  bannedKeys?: string[];
};

type Options = [RootConfigWithoutRulesOptions];
type MessageIds = "inlineRules" | "bannedKey";

const namesSchema = { type: "array", items: { type: "string" }, uniqueItems: true } as const;

function getConfigObjects(node: TSESTree.Node | null): TSESTree.ObjectExpression[] {
  switch (node?.type) {
    case AST_NODE_TYPES.ObjectExpression:
      return [node];
    case AST_NODE_TYPES.ArrayExpression:
      return node.elements.flatMap(getConfigObjects);
    case AST_NODE_TYPES.CallExpression:
      return getStaticPath(node.callee) === "defineConfig" ? node.arguments.flatMap(getConfigObjects) : [];
    case AST_NODE_TYPES.TSAsExpression:
    case AST_NODE_TYPES.TSSatisfiesExpression:
      return getConfigObjects(node.expression);
    default:
      return [];
  }
}

function hasInlineRules(node: TSESTree.Property): boolean {
  if (getPropertyKeyName(node) !== "rules") return false;
  if (node.value.type !== AST_NODE_TYPES.ObjectExpression) return false;
  return node.value.properties.some((entry) => entry.type === AST_NODE_TYPES.Property);
}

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
      bannedKey:
        "Don't declare `{{key}}` in the root lint config. Move it to an intent-named file (e.g. `lint/react-performance.ts`) and add that file to `extends`.",
    },
    schema: [
      {
        type: "object",
        properties: { configFiles: namesSchema, bannedKeys: namesSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ configFiles = DEFAULT_CONFIG_FILES, bannedKeys }]) {
    if (!configFiles.includes(basename(context.filename))) return {};
    const bannedKeyNames = new Set<string | null>(bannedKeys);

    return {
      ExportDefaultDeclaration(node) {
        for (const { properties } of getConfigObjects(node.declaration)) {
          for (const property of properties) {
            if (property.type !== AST_NODE_TYPES.Property || hasInlineRules(property)) continue;
            const key = getPropertyKeyName(property);
            if (bannedKeyNames.has(key)) context.report({ node: property, messageId: "bannedKey", data: { key: String(key) } });
          }
        }
      },
      Property(node) {
        if (hasInlineRules(node)) context.report({ node, messageId: "inlineRules" });
      },
    };
  },
});
