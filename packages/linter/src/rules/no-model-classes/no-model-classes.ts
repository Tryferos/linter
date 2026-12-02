import type { TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { getModelFileName } from "../../utils/model-path.ts";

type Options = [];
type MessageIds = "noModelClass";

export const noModelClasses = createRule<Options, MessageIds>({
  name: "no-model-classes",
  meta: {
    type: "suggestion",
    docs: {
      category: "models",
      description: "Disallow classes in model files; write plain functions instead.",
    },
    messages: {
      noModelClass: "Write models as plain functions that take the data as their first argument, not classes.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    if (getModelFileName(context.filename) === null) return {};

    function report(node: TSESTree.Node): void {
      context.report({ node, messageId: "noModelClass" });
    }

    return { ClassDeclaration: report, ClassExpression: report };
  },
});
