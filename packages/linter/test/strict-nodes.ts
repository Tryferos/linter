import type { RuleContext, RuleListener, RuleModule, SourceCode } from "@typescript-eslint/utils/ts-eslint";
import type { JsonValue } from "./rule-cases.ts";

type AnyRule = RuleModule<string, JsonValue[]>;
type VisitorKeys = SourceCode["visitorKeys"];

function isNode(value: object): value is { type: string } {
  return "type" in value && typeof value.type === "string";
}

function createStrictView(visitorKeys: VisitorKeys) {
  const proxies = new WeakMap<object, object>();
  const targets = new WeakMap<object, object>();

  function strict(value: unknown): unknown {
    if (typeof value !== "object" || value === null || targets.has(value)) return value;
    const cached = proxies.get(value);
    if (cached !== undefined) return cached;
    const proxy = new Proxy(value, {
      get(target, key, receiver) {
        const isMissing = typeof key === "string" && isNode(target) && !(key in target) && visitorKeys[target.type]?.includes(key) !== true;
        if (isMissing) throw new Error(`Rule read \`${key}\`, which a ${target.type} node doesn't have.`);
        const property: unknown = Reflect.get(target, key, receiver);
        const isMethod = typeof property === "function" && !isNode(target) && !Array.isArray(target);
        if (isMethod) return (...args: unknown[]) => strict(Reflect.apply(property, target, args.map(unwrap)));
        return strict(property);
      },
    });
    proxies.set(value, proxy);
    targets.set(proxy, value);
    return proxy;
  }

  function unwrap(value: unknown): unknown {
    return typeof value === "object" && value !== null ? (targets.get(value) ?? value) : value;
  }

  return { strict, unwrap };
}

export function withStrictNodes(rule: AnyRule): AnyRule {
  return {
    ...rule,
    create(context) {
      const { strict, unwrap } = createStrictView(context.sourceCode.visitorKeys);
      const sourceCode = new Proxy(context.sourceCode, {
        get(target, key) {
          const value: unknown = Reflect.get(target, key, target);
          if (typeof value !== "function") return value;
          return (...args: unknown[]) => strict(Reflect.apply(value, target, args.map(unwrap)));
        },
      });
      const strictContext: RuleContext<string, JsonValue[]> = Object.create(context, {
        sourceCode: { value: sourceCode },
      });
      const listener: RuleListener = rule.create(strictContext);
      return Object.fromEntries(
        Object.entries(listener).flatMap(([selector, handle]) =>
          handle === undefined ? [] : [[selector, (node: unknown): unknown => Reflect.apply(handle, undefined, [strict(node)])]],
        ),
      );
    },
  };
}
