import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noParamMutation } from "./no-param-mutation.ts";

function error(call: string, name: string) {
  return { messageId: "paramMutation", data: { call, name } } as const;
}

const cases: RuleCasesFor<typeof noParamMutation> = {
  valid: [
    "function merge(shader) { return Object.assign({}, shader, { ready: true }); }",
    "function merge(shader) { const copy = { ...shader }; Object.assign(copy, { ready: true }); return copy; }",
    "const shader = {}; Object.assign(shader, { ready: true });",
    "Object.assign(globalThis, { ready: true });",
    "function merge(shader) { Object.keys(shader); }",
    "function merge(shader) { Object.freeze(shader); }",
    "function merge(shader) { assign(shader, { ready: true }); }",
    "function merge(shader) { Object.assign(); }",
    "function merge(shader) { Object.assign(getShader(shader), { ready: true }); }",
    "function merge(shader) { Object.assign(this.shader, { ready: true }); }",
    "function merge(shader) { return (other) => Object.assign(target, other); }",
    "function merge(shader) { { const shader = {}; Object.assign(shader, { ready: true }); } }",
    "function open(router: Router) { router.push('/'); }",
    "function open(router) { router.push('/'); }",
    "function add(items: string[]) { items.at(0); }",
    "function add(items: string[]) { items[push]('a'); }",
    "function add(items: string[]) { const all = [...items]; all.push('a'); }",
    "function add(byId: Map<string, User>) { byId.add('a'); byId.get('a'); }",
    "function add(ids: Set<string>) { ids.set('a'); ids.has('a'); }",
    "function add({ items }: { items: string[] }) { items.push('a'); }",
    "function add(user: { items: string[] }) { user.items.push('a'); }",
    "const items: string[] = []; items.push('a');",
    "function add(items: string[]) { push('a'); }",
    "function add() { missing.push('a'); }",
  ],
  invalid: [
    {
      code: "function align(shader) { Object.assign(shader, { fragmentShader: '' }); }",
      errors: [{ ...error("Object.assign", "shader"), ...at(1, 40, 1, 46) }],
    },
    { code: "const align = (shader) => Object.assign(shader.uniforms, { time: 0 });", errors: [error("Object.assign", "shader")] },
    { code: "const align = function ({ uniforms }) { Object.assign(uniforms, {}); };", errors: [error("Object.assign", "uniforms")] },
    { code: "function align(...shaders) { Object.assign(shaders, []); }", errors: [error("Object.assign", "shaders")] },
    { code: "function align(shader = {}) { return () => Object.assign(shader, {}); }", errors: [error("Object.assign", "shader")] },
    { code: "function align(shader) { Object.defineProperty(shader, 'a', {}); }", errors: [error("Object.defineProperty", "shader")] },
    { code: "function align(shader) { Object.defineProperties(shader, {}); }", errors: [error("Object.defineProperties", "shader")] },
    { code: "function align(shader) { Object.setPrototypeOf(shader, null); }", errors: [error("Object.setPrototypeOf", "shader")] },
    { code: "function align(shader) { Reflect.set(shader, 'a', 1); }", errors: [error("Reflect.set", "shader")] },
    { code: "function align(shader) { Reflect.defineProperty(shader, 'a', {}); }", errors: [error("Reflect.defineProperty", "shader")] },
    { code: "function align(shader) { Reflect.deleteProperty(shader, 'a'); }", errors: [error("Reflect.deleteProperty", "shader")] },
    { code: "function align(shader) { Reflect.setPrototypeOf(shader, null); }", errors: [error("Reflect.setPrototypeOf", "shader")] },
    { code: "class Earth { align(shader) { Object['assign'](shader, {}); } }", errors: [error("Object.assign", "shader")] },
    {
      code: "function add(items: string[]) { items.push('a'); }",
      errors: [{ messageId: "paramMethod", data: { name: "items", method: "push" }, ...at(1, 33, 1, 38) }],
    },
    ...["copyWithin", "fill", "pop", "reverse", "shift", "sort", "splice", "unshift"].map((method) => ({
      code: `function change(items: Array<string>) { return () => items.${method}(); }`,
      errors: [{ messageId: "paramMethod" as const, data: { name: "items", method } }],
    })),
    ...["set", "delete", "clear"].map((method) => ({
      code: `const change = (byId: Map<string, User>) => byId.${method}('a');`,
      errors: [{ messageId: "paramMethod" as const, data: { name: "byId", method } }],
    })),
    ...["add", "delete", "clear"].map((method) => ({
      code: `const change = (ids: Set<string>) => ids.${method}('a');`,
      errors: [{ messageId: "paramMethod" as const, data: { name: "ids", method } }],
    })),
    {
      code: "function add(pair: [string, string]) { pair.reverse(); }",
      errors: [{ messageId: "paramMethod", data: { name: "pair", method: "reverse" } }],
    },
  ],
};

runRuleCases("no-param-mutation", noParamMutation, cases);
