import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";
import { createReturnCollector, getFunctionName } from "../../utils/functions.ts";
import { getJsxAttributeValue, getJsxName } from "../../utils/jsx-names.ts";
import { getRenderedValues } from "../../utils/rendered-values.ts";
import { getMemberName } from "../../utils/static-name.ts";

type MessageIds = "notListItem" | "missingListItem";

const LISTS = new Set(["ul", "ol"]);
const LIST_ITEM = "li";
const LIST_CHILDREN = new Set([LIST_ITEM, "script", "template"]);
const FRAGMENTS = new Set(["Fragment", "React.Fragment"]);
const MAPPERS = new Set<string | null>(["map", "flatMap"]);
const HTML_NAME = /^[a-z]/;
const COMPONENT_NAME = /^[A-Z]/;
const INTERACTIVE_NAME = /(?:Link|Button)$/;

interface Root {
  tag: string;
  isRenderProp: boolean;
}

/** The outermost element: the one in the `render` prop, else its own. `m.li` and `motion.li` are an `li`. */
function getRoot(element: TSESTree.JSXElement): Root {
  const render = getJsxAttributeValue(element, "render");
  const replacement = render?.type === AST_NODE_TYPES.JSXExpressionContainer ? render.expression : null;
  const isRenderProp = replacement?.type === AST_NODE_TYPES.JSXElement;
  const { openingElement } = isRenderProp ? replacement : element;
  return { tag: getJsxName(openingElement.name).replace(/.*\./, ""), isRenderProp };
}

/** Other components may render their own `li`, so only the ones that can't are known to be something else. */
function isKnownNotListItem({ tag, isRenderProp }: Root): boolean {
  if (HTML_NAME.test(tag)) return !LIST_CHILDREN.has(tag);
  return isRenderProp && INTERACTIVE_NAME.test(tag);
}

function isElement(node: TSESTree.Node): node is TSESTree.JSXElement {
  return node.type === AST_NODE_TYPES.JSXElement;
}

function isMapCall(node: TSESTree.Node): node is TSESTree.CallExpression {
  if (node.type !== AST_NODE_TYPES.CallExpression || node.callee.type !== AST_NODE_TYPES.MemberExpression) return false;
  return MAPPERS.has(getMemberName(node.callee));
}

export const listItemChildren = createRule<[], MessageIds>({
  name: "list-item-children",
  meta: {
    type: "problem",
    docs: {
      category: "explicit-behavior",
      description: "Require the children of `<ul>` and `<ol>` to be `<li>`, in every branch of an item component.",
    },
    messages: {
      notListItem:
        "`<{{element}}>` sits directly in `<{{list}}>`, where only `<li>` is allowed, so screen readers miscount the list. Wrap it in `<li>`, or move it out of the list.",
      missingListItem:
        "`{{component}}` returns `<li>` in one branch and `<{{element}}>` in this one, which breaks the list around it. Wrap it in `<li>`.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    const lists: { list: string; element: TSESTree.JSXElement }[] = [];
    const { listeners, getReturned, returnsByFunction } = createReturnCollector();

    function getListChildren(node: TSESTree.Node): TSESTree.JSXElement[] {
      return getRenderedValues(node).flatMap((value) => {
        if (value.type === AST_NODE_TYPES.JSXFragment) return value.children.flatMap(getListChildren);
        if (isElement(value)) {
          const isFragment = FRAGMENTS.has(getJsxName(value.openingElement.name));
          return isFragment ? value.children.flatMap(getListChildren) : [value];
        }
        return isMapCall(value) ? value.arguments.flatMap(getReturned).flatMap(getListChildren) : [];
      });
    }

    function checkLists(): void {
      for (const { list, element } of lists) {
        for (const child of element.children.flatMap(getListChildren)) {
          const root = getRoot(child);
          if (!isKnownNotListItem(root)) continue;
          context.report({ node: child.openingElement, messageId: "notListItem", data: { element: root.tag, list } });
        }
      }
    }

    function checkComponents(): void {
      for (const { owner, values } of returnsByFunction.values()) {
        const component = getFunctionName(owner);
        if (!COMPONENT_NAME.test(component)) continue;
        const branches = values
          .flatMap(getRenderedValues)
          .filter(isElement)
          .map((element) => ({ element, root: getRoot(element) }));
        if (!branches.some(({ root }) => root.tag === LIST_ITEM)) continue;
        for (const { element, root } of branches.filter((branch) => isKnownNotListItem(branch.root))) {
          const data = { component, element: root.tag };
          context.report({ node: element.openingElement, messageId: "missingListItem", data });
        }
      }
    }

    return {
      ...listeners,
      JSXElement(element) {
        const { tag } = getRoot(element);
        if (LISTS.has(tag)) lists.push({ list: tag, element });
      },
      "Program:exit"() {
        checkLists();
        checkComponents();
      },
    };
  },
});
