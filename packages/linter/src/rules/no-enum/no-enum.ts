import { createRule } from "../../utils/create-rule.ts";

type Options = [];
type MessageIds = "noEnum";

export const noEnum = createRule<Options, MessageIds>({
  name: "no-enum",
  meta: {
    type: "suggestion",
    docs: {
      category: "types",
      description: "Disallow TypeScript enums; use an `as const` object or a union type instead.",
    },
    messages: {
      noEnum: "Don't use `enum`. Use an `as const` object with a derived union type, or a plain union type.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      TSEnumDeclaration(node) {
        context.report({ node, messageId: "noEnum" });
      },
    };
  },
});
