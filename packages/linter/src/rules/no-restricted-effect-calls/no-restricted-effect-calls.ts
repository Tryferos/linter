import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { globToRegExp } from "../../utils/globs.ts";
import { getStaticPath } from "../../utils/static-path.ts";

const EFFECTS = new Set(["useEffect", "useLayoutEffect", "React.useEffect", "React.useLayoutEffect"]);

export type RestrictedEffectCalls = {
  /** Paths of the calls, like `fetch` or `axios.*`. `*` matches any part of the path. */
  calls: string[];
  /** Where the work belongs instead. Ends the message. */
  use: string;
};

export type NoRestrictedEffectCallsOptions = {
  /**
   * Calls to report in effects. Replaces the defaults.
   * @default data fetching with `fetch`, `axios`, `ky` and `apiClient`
   */
  restricted?: RestrictedEffectCalls[];
};

type Options = [NoRestrictedEffectCallsOptions];
type MessageIds = "restrictedEffectCall";

const DEFAULT_RESTRICTED: RestrictedEffectCalls[] = [
  {
    calls: ["fetch", "window.fetch", "globalThis.fetch", "axios", "axios.*", "ky", "ky.*", "apiClient.*"],
    use: "Fetch with a data library such as TanStack Query, or in the framework's loader or server component.",
  },
];

function isEffectCallback(node: TSESTree.Node): boolean {
  const { parent } = node;
  return (
    parent?.type === AST_NODE_TYPES.CallExpression &&
    parent.arguments[0] === node &&
    EFFECTS.has(getStaticPath(parent.callee))
  );
}

function isInEffect(node: TSESTree.Node): boolean {
  for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
    if (isEffectCallback(ancestor)) return true;
  }
  return false;
}

export const noRestrictedEffectCalls = createRule<Options, MessageIds>({
  name: "no-restricted-effect-calls",
  meta: {
    type: "suggestion",
    docs: {
      category: "react-effects",
      description: "Disallow calls in effects that have a better place, such as data fetching.",
    },
    messages: {
      restrictedEffectCall: "`{{call}}` runs in an effect. {{use}}",
    },
    schema: [
      {
        type: "object",
        properties: {
          restricted: {
            type: "array",
            minItems: 1,
            items: {
              type: "object",
              properties: {
                calls: { type: "array", items: { type: "string", minLength: 1 }, minItems: 1, uniqueItems: true },
                use: { type: "string", minLength: 1 },
              },
              required: ["calls", "use"],
              additionalProperties: false,
            },
          },
        },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ restricted = DEFAULT_RESTRICTED }]) {
    const compiled = restricted.map(({ calls, use }) => ({ patterns: calls.map(globToRegExp), use }));
    return {
      CallExpression(node) {
        const call = getStaticPath(node.callee);
        const match = compiled.find(({ patterns }) => patterns.some((pattern) => pattern.test(call)));
        if (match === undefined || !isInEffect(node)) return;
        context.report({ node, messageId: "restrictedEffectCall", data: { call, use: match.use } });
      },
    };
  },
});
