import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { DEFAULT_IGNORED_FOLDERS, foldersSchema, isInFolder } from "../../utils/folders.ts";
import { componentNamesSchema, getJsxName, isIconName } from "../../utils/jsx-names.ts";

const DEFAULT_BUTTONS = ["button", "Button", "IconButton"];
const DEFAULT_TOOLTIPS = ["Tooltip", "TooltipTrigger", "Tooltip.Trigger"];
const DEFAULT_TOOLTIP_PROP = "tooltip";
const DEFAULT_HINT = "Add a tooltip that names the action.";

export type IconButtonTooltipOptions = {
  /**
   * Folders that are not checked.
   * @default ["components/ui"]
   */
  ignoredFolders?: string[];
  /**
   * Elements and components that are buttons.
   * @default ["button", "Button", "IconButton"]
   */
  buttons?: string[];
  /**
   * Components that give the button inside them a tooltip.
   * @default ["Tooltip", "TooltipTrigger", "Tooltip.Trigger"]
   */
  tooltips?: string[];
  /**
   * Prop that gives a button its own tooltip.
   * @default "tooltip"
   */
  tooltipProp?: string;
  /**
   * Last sentence of the message, which tells how to add the tooltip in this project.
   * @default "Add a tooltip that names the action."
   */
  hint?: string;
};

type Options = [IconButtonTooltipOptions];
type MessageIds = "missingTooltip";
const ICON = true;
const TEXT = false;
type Content = typeof ICON | typeof TEXT;

const nonEmptyString = { type: "string", minLength: 1 } as const;

export const iconButtonTooltip = createRule<Options, MessageIds>({
  name: "icon-button-tooltip",
  meta: {
    type: "suggestion",
    docs: {
      category: "design-system",
      description: "Require a tooltip on buttons that show an icon without text.",
    },
    messages: {
      missingTooltip: "`<{{button}}>` shows an icon without text, so readers have to guess what it does. {{hint}}",
    },
    schema: [
      {
        type: "object",
        properties: {
          ignoredFolders: foldersSchema,
          buttons: componentNamesSchema,
          tooltips: componentNamesSchema,
          tooltipProp: nonEmptyString,
          hint: nonEmptyString,
        },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(
    context,
    [
      {
        ignoredFolders = DEFAULT_IGNORED_FOLDERS,
        buttons = DEFAULT_BUTTONS,
        tooltips = DEFAULT_TOOLTIPS,
        tooltipProp = DEFAULT_TOOLTIP_PROP,
        hint = DEFAULT_HINT,
      },
    ],
  ) {
    if (isInFolder(context.filename, ignoredFolders)) return {};

    return {
      JSXElement(node) {
        const button = getJsxName(node.openingElement.name);
        if (!buttons.includes(button)) return;

        const hasTooltip = findAttribute(node, tooltipProp) !== undefined || isInsideTooltip(node, tooltips);
        if (hasTooltip || !isIconOnly(getShownChildren(node))) return;

        context.report({ node: node.openingElement, messageId: "missingTooltip", data: { button, hint } });
      },
    };
  },
});

function findAttribute(element: TSESTree.JSXElement, name: string): TSESTree.JSXAttribute | undefined {
  return element.openingElement.attributes.find(
    (attribute): attribute is TSESTree.JSXAttribute =>
      attribute.type === AST_NODE_TYPES.JSXAttribute && attribute.name.name === name,
  );
}

function isInsideTooltip(element: TSESTree.JSXElement, tooltips: string[]): boolean {
  let ancestor: TSESTree.Node | undefined = element.parent;
  while (ancestor) {
    if (ancestor.type === AST_NODE_TYPES.JSXElement && tooltips.includes(getJsxName(ancestor.openingElement.name))) {
      return true;
    }
    ancestor = ancestor.parent;
  }
  return false;
}

/** `<Close render={<Button />}><IconX /></Close>` shows the children of `Close` inside the button. */
function getShownChildren(button: TSESTree.JSXElement): TSESTree.JSXChild[] {
  const attribute = button.parent.parent;
  // Stryker disable next-line OptionalChaining: only Program has no parent.
  const isRenderProp = attribute?.type === AST_NODE_TYPES.JSXAttribute && attribute.name.name === "render";
  return isRenderProp && button.children.length === 0 ? attribute.parent.parent.children : button.children;
}

function isIconOnly(children: TSESTree.JSXChild[]): boolean {
  const contents = children.flatMap(getContents);
  return contents.length > 0 && contents.every((content) => content === ICON);
}

/** Anything that might render text counts as text, so only buttons that surely have none are reported. */
function getContents(node: TSESTree.Node): Content[] {
  switch (node.type) {
    case AST_NODE_TYPES.JSXText:
      return node.value.trim() === "" ? [] : [TEXT];
    case AST_NODE_TYPES.JSXEmptyExpression:
      return [];
    case AST_NODE_TYPES.Literal:
      return node.value === null || typeof node.value === "boolean" || node.value === "" ? [] : [TEXT];
    case AST_NODE_TYPES.JSXExpressionContainer:
      return getContents(node.expression);
    case AST_NODE_TYPES.ConditionalExpression:
      return [...getContents(node.consequent), ...getContents(node.alternate)];
    case AST_NODE_TYPES.LogicalExpression:
      return node.operator === "&&"
        ? getContents(node.right)
        : [...getContents(node.left), ...getContents(node.right)];
    case AST_NODE_TYPES.JSXFragment:
      return node.children.flatMap(getContents);
    case AST_NODE_TYPES.JSXElement:
      return getElementContents(node);
    default:
      return [TEXT];
  }
}

function getElementContents(element: TSESTree.JSXElement): Content[] {
  const name = getJsxName(element.openingElement.name);
  const isIcon = name === "svg" || name.endsWith(".icon") || isIconName(name);
  if (isIcon) return [ICON];
  if (isScreenReaderOnly(element)) return [];
  return element.children.length > 0 ? element.children.flatMap(getContents) : [TEXT];
}

function isScreenReaderOnly(element: TSESTree.JSXElement): boolean {
  const value = findAttribute(element, "className")?.value;
  if (value?.type !== AST_NODE_TYPES.Literal) return false;
  const classes = String(value.value).split(/\s/);
  return classes.includes("sr-only") && !classes.some((className) => className.endsWith("not-sr-only"));
}
