import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";
import { getJsxAttributeValue, getJsxName } from "../../utils/jsx-names.ts";
import { getRenderedValues } from "../../utils/rendered-values.ts";

type MessageIds = "duplicateKey";

interface KeyedElement {
  name: string;
  key: TSESTree.Node;
}

function getKeyedElements(child: TSESTree.Node): KeyedElement[] {
  return getRenderedValues(child).flatMap((value) => {
    if (value.type !== AST_NODE_TYPES.JSXElement) return [];
    const key = getJsxAttributeValue(value, "key");
    if (key === null) return [];
    const name = getJsxName(value.openingElement.name);
    return [{ name, key: key.type === AST_NODE_TYPES.JSXExpressionContainer ? key.expression : key }];
  });
}

export const noDuplicateSiblingKeys = createRule<[], MessageIds>({
  name: "no-duplicate-sibling-keys",
  meta: {
    type: "problem",
    docs: {
      category: "explicit-behavior",
      description: "Disallow the same `key` on two elements written next to each other.",
    },
    messages: {
      duplicateKey:
        "`<{{element}}>` has the same key as its sibling `<{{sibling}}>`, so React can duplicate or drop one of them. Give each its own key.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    function getKeyText(key: TSESTree.Node): string {
      return key.type === AST_NODE_TYPES.Literal ? `"${String(key.value)}"` : context.sourceCode.getText(key);
    }

    function checkChildren({ children }: TSESTree.JSXElement | TSESTree.JSXFragment): void {
      const nameByKey = new Map<string, string>();
      for (const child of children) {
        const elements = getKeyedElements(child).map(({ name, key }) => ({ name, key, text: getKeyText(key) }));
        for (const { name, key, text } of elements) {
          const sibling = nameByKey.get(text);
          if (sibling === undefined) continue;
          context.report({ node: key, messageId: "duplicateKey", data: { element: name, sibling } });
        }
        for (const { name, text } of elements) nameByKey.set(text, name);
      }
    }

    return { JSXElement: checkChildren, JSXFragment: checkChildren };
  },
});
