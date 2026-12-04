import type { TSESTree } from "@typescript-eslint/utils";
import { DEFAULT_COMPONENT_FOLDERS, isComponentFile } from "../../utils/component-files.ts";
import { createRule } from "../../utils/create-rule.ts";
import { DEFAULT_IGNORED_FOLDERS, foldersSchema } from "../../utils/folders.ts";

export type NoInlineTypeOperatorsOptions = {
  /**
   * Folders whose `.tsx` files are checked.
   * @default ["components"]
   */
  componentFolders?: string[];
  /**
   * Folders to skip.
   * @default ["components/ui"]
   */
  ignoredFolders?: string[];
};

type Options = [NoInlineTypeOperatorsOptions];
type MessageIds = "inlineTypeOperator";

export const noInlineTypeOperators = createRule<Options, MessageIds>({
  name: "no-inline-type-operators",
  meta: {
    type: "suggestion",
    docs: {
      category: "components",
      description: "Disallow conditional and mapped types in component files.",
    },
    messages: {
      inlineTypeOperator:
        "Conditional and mapped types are reusable utility types. Move this one out of the component file into a types file.",
    },
    schema: [
      {
        type: "object",
        properties: { componentFolders: foldersSchema, ignoredFolders: foldersSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ componentFolders: DEFAULT_COMPONENT_FOLDERS, ignoredFolders: DEFAULT_IGNORED_FOLDERS }],
  create(context, [{ componentFolders = DEFAULT_COMPONENT_FOLDERS, ignoredFolders = DEFAULT_IGNORED_FOLDERS }]) {
    if (!isComponentFile(context.filename, { componentFolders, ignoredFolders })) return {};

    function report(node: TSESTree.Node): void {
      context.report({ node, messageId: "inlineTypeOperator" });
    }

    return { TSConditionalType: report, TSMappedType: report };
  },
});
