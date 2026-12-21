import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import {
  createReturnCollector,
  type FunctionNode,
  getEnclosingFunctions,
  getFunctionName,
} from "../../utils/functions.ts";
import { getPropertyKeyName } from "../../utils/static-name.ts";
import { getStaticPath } from "../../utils/static-path.ts";

type MessageIds = "listenerTeardown" | "intervalTeardown";

const GLOBAL_LISTENER = /^(?:(window|document|globalThis|navigation|visualViewport)(?:\.\w+)*\.)?addEventListener$/;
const LISTENER_REMOVAL = /(?:^|\.)removeEventListener$/;
const INTERVAL = /^(?:window\.|globalThis\.)?setInterval$/;
const EFFECT = /(?:^|\.)use(?:Layout|Insertion)?Effect$/;
const COMPONENT_OR_HOOK = /^(?:[A-Z]|use[A-Z])/;
const SELF_REMOVING_OPTIONS = new Set<string | null>(["once", "signal"]);

interface Listener {
  node: TSESTree.CallExpression;
  target: string;
  handler: string;
  scope: FunctionNode[];
  root: FunctionNode | undefined;
}

interface Removal {
  handler: string;
  root: FunctionNode | undefined;
}

function isEffectCallback(node: FunctionNode): boolean {
  const { parent } = node;
  return parent.type === AST_NODE_TYPES.CallExpression && EFFECT.test(getStaticPath(parent.callee));
}

/** Functions that could return the teardown: up to the effect, or up to a named function outside components. */
function getTeardownScope(functions: FunctionNode[]): FunctionNode[] {
  const effect = functions.findIndex(isEffectCallback);
  if (effect !== -1) return functions.slice(0, effect + 1);
  const outermost = functions.at(-1);
  if (outermost === undefined) return [];
  const name = getFunctionName(outermost);
  return name === "" || COMPONENT_OR_HOOK.test(name) ? [] : functions;
}

/** `once` and `signal` end the listener. Options from elsewhere may hold either. */
function endsByOptions(options: TSESTree.CallExpressionArgument | undefined): boolean {
  if (options === undefined || options.type === AST_NODE_TYPES.Literal) return false;
  if (options.type !== AST_NODE_TYPES.ObjectExpression) return true;
  return options.properties.some(
    (property) =>
      property.type === AST_NODE_TYPES.SpreadElement || SELF_REMOVING_OPTIONS.has(getPropertyKeyName(property)),
  );
}

function isValue(node: TSESTree.Expression): boolean {
  if (node.type === AST_NODE_TYPES.Identifier) return node.name !== "undefined";
  return node.type !== AST_NODE_TYPES.Literal;
}

export const listenerTeardown = createRule<[], MessageIds>({
  name: "listener-teardown",
  meta: {
    type: "problem",
    docs: {
      category: "explicit-behavior",
      description: "Require functions that add a global listener or start an interval to offer a way to stop it.",
    },
    messages: {
      listenerTeardown:
        "Nothing outside this function can remove its listener on `{{target}}`, so it can outlive its caller or be added twice. Return a function that removes it, or pass a `signal`.",
      intervalTeardown: "`{{call}}` drops its id, so nothing can stop the interval. Keep the id to clear it.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    const listeners: Listener[] = [];
    const removals = new Set<Removal>();
    const returns = createReturnCollector();

    function checkInterval(node: TSESTree.CallExpression, call: string): void {
      const isDropped = node.parent.type === AST_NODE_TYPES.ExpressionStatement;
      const isInFunction = getEnclosingFunctions(node).length > 0;
      if (isDropped && isInFunction) context.report({ node, messageId: "intervalTeardown", data: { call } });
    }

    function hasTeardown({ scope, handler, root }: Listener): boolean {
      const isReturned = scope.some((owner) => returns.getReturned(owner).some(isValue));
      return isReturned || [...removals].some((removal) => removal.handler === handler && removal.root !== root);
    }

    return {
      ...returns.listeners,
      CallExpression(node) {
        const call = getStaticPath(node.callee);
        if (INTERVAL.test(call)) checkInterval(node, call);
        const [, handlerNode, options] = node.arguments;
        if (handlerNode === undefined) return;
        const handler = context.sourceCode.getText(handlerNode);
        const functions = getEnclosingFunctions(node);
        const root = functions.at(-1);
        if (LISTENER_REMOVAL.test(call)) removals.add({ handler, root });
        const listener = GLOBAL_LISTENER.exec(call);
        const scope = getTeardownScope(functions);
        if (listener === null || endsByOptions(options) || scope.length === 0) return;
        listeners.push({ node, target: listener[1] ?? "window", handler, scope, root });
      },
      "Program:exit"() {
        for (const listener of listeners.filter((candidate) => !hasTeardown(candidate))) {
          const { node, target } = listener;
          context.report({ node: node.callee, messageId: "listenerTeardown", data: { target } });
        }
      },
    };
  },
});
