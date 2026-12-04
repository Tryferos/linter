import { AST_NODE_TYPES } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { componentNamesSchema, isIconName } from "../../utils/jsx-names.ts";

const DEFAULT_IGNORED_COMPONENTS = ["IconButton"];

export type IconSizeClassesOptions = {
  /**
   * Components named like an icon that are not one, so they may take a `size` prop.
   * @default ["IconButton"]
   */
  ignoredComponents?: string[];
};

type Options = [IconSizeClassesOptions];
type MessageIds = "useSizeClass";

export const iconSizeClasses = createRule<Options, MessageIds>({
  name: "icon-size-classes",
  meta: {
    type: "suggestion",
    docs: {
      category: "design-system",
      description: "Disallow the `size` prop on icons; size them with a `size-*` class.",
    },
    messages: {
      useSizeClass: 'Size `<{{icon}}>` with a `size-*` class, like `className="size-5"`, instead of a `size` prop.',
    },
    schema: [
      {
        type: "object",
        properties: { ignoredComponents: componentNamesSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{ ignoredComponents: DEFAULT_IGNORED_COMPONENTS }],
  create(context, [{ ignoredComponents = DEFAULT_IGNORED_COMPONENTS }]) {
    return {
      JSXAttribute(node) {
        const element = node.parent;
        if (node.name.name !== "size" || element.name.type !== AST_NODE_TYPES.JSXIdentifier) return;

        const { name } = element.name;
        const isIcon = isIconName(name) && !ignoredComponents.includes(name);
        if (isIcon) context.report({ node, messageId: "useSizeClass", data: { icon: name } });
      },
    };
  },
});
