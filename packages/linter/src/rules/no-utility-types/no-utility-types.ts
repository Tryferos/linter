import { AST_NODE_TYPES } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";

const DEFAULT_BANNED = ["Partial", "Required", "Pick", "Omit", "Readonly", "Record", "Exclude", "Extract"];

export type NoUtilityTypesOptions = {
  /**
   * Utility types to report.
   * @default ["Partial", "Required", "Pick", "Omit", "Readonly", "Record", "Exclude", "Extract"]
   */
  banned?: string[];
};

type Options = [NoUtilityTypesOptions];
type MessageIds = "noUtilityType";

export const noUtilityTypes = createRule<Options, MessageIds>({
  name: "no-utility-types",
  meta: {
    type: "suggestion",
    docs: {
      category: "types",
      description: "Disallow TypeScript utility types; declare explicit types instead.",
    },
    messages: {
      noUtilityType: "Avoid `{{name}}<...>`. Declare an explicit, named type instead.",
    },
    schema: [
      {
        type: "object",
        properties: { banned: { type: "array", items: { type: "string" }, uniqueItems: true } },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ banned: DEFAULT_BANNED }],
  create(context, [{ banned = DEFAULT_BANNED }]) {
    const bannedNames = new Set(banned);
    return {
      TSTypeReference(node) {
        if (node.typeName.type !== AST_NODE_TYPES.Identifier) return;
        if (!bannedNames.has(node.typeName.name)) return;
        context.report({ node, messageId: "noUtilityType", data: { name: node.typeName.name } });
      },
    };
  },
});
