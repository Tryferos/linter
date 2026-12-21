import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { listenerTeardown } from "./listener-teardown.ts";

const listener = (target = "window") => ({ messageId: "listenerTeardown", data: { target } }) as const;
const interval = (call: string) => ({ messageId: "intervalTeardown", data: { call } }) as const;

const cases: RuleCasesFor<typeof listenerTeardown> = {
  valid: [
    "window.addEventListener('error', report);",
    "function watch() { window.addEventListener('x', f); return () => window.removeEventListener('x', f); }",
    "function watch() { window.addEventListener('x', f); return stop; }",
    "const watch = () => { window.addEventListener('x', f); return { stop }; };",
    "function create() { function start() { window.addEventListener('x', f); } return { start }; }",
    "function watch() { window.addEventListener('x', f, { once: true }); }",
    "function watch() { window.addEventListener('x', f, { passive: true, signal }); }",
    "function watch() { window.addEventListener('x', f, { ...options }); }",
    "function watch() { window.addEventListener('x', f, options); }",
    "function watch(button) { button.addEventListener('x', f); }",
    "function watch() { document.querySelector('a').addEventListener('x', f); }",
    "function watch() { myWindow.addEventListener('x', f); }",
    "function watch() { window.addEventListeners('x', f); }",
    "class Drag { start() { window.addEventListener('x', this.move); } }",
    "function watch() { window.addEventListener('x'); }",
    "const { a } = () => { window.addEventListener('x', f); };",
    "function useA() { const g = useEffectEvent(() => { window.addEventListener('x', f); }); }",
    "function useA() { reuseEffect(() => { window.addEventListener('x', f); }); }",
    "setup(() => { window.addEventListener('x', f); });",
    "function start() { window.addEventListener('x', f); } function stop() { window.removeEventListener('x', f); }",
    "function start() { addEventListener('x', f); } function stop() { removeEventListener('x', f); }",
    "function start() { window.addEventListener('x', f); } window.removeEventListener('x', f);",
    "function useDrag() { return { onDown() { window.addEventListener('x', f); } }; }",
    "function useDrag() { const onDown = () => { window.addEventListener('x', f); }; }",
    "function Drag() { const onDown = () => { window.addEventListener('x', f); }; }",
    "function useA() { useEffect(() => { window.addEventListener('x', f); return () => stop(); }, []); }",
    "function useA() { useEffect(() => { const start = () => { window.addEventListener('x', f); }; return stop; }); }",
    "setInterval(tick, 1000);",
    "function start() { timer = setInterval(tick, 1000); }",
    "function start() { const timer = setInterval(tick, 1000); clearInterval(timer); }",
    "function start() { setInterval(tick, 1000).unref(); }",
    "function start() { clock.setInterval(tick, 1000); }",
    "function start() { setIntervals(tick, 1000); }",
  ],
  invalid: [
    {
      code: "function watch() { window.addEventListener('x', f); }",
      errors: [{ ...listener(), ...at(1, 20, 1, 43) }],
    },
    { code: "const watch = () => { document.addEventListener('x', f); };", errors: [listener("document")] },
    { code: "function watch() { document.body.addEventListener('x', f); }", errors: [listener("document")] },
    { code: "function watch() { globalThis.addEventListener('x', f); }", errors: [listener("globalThis")] },
    { code: "function watch() { visualViewport?.addEventListener('x', f); }", errors: [listener("visualViewport")] },
    { code: "function watch() { window.navigation.addEventListener('x', f); }", errors: [listener()] },
    { code: "function watch() { navigation.addEventListener('x', f); }", errors: [listener("navigation")] },
    { code: "function watch() { addEventListener('x', f); }", errors: [listener()] },
    { code: "function watch() { window.addEventListener('x', f, true); }", errors: [listener()] },
    { code: "function watch() { window.addEventListener('x', f, { passive: true }); }", errors: [listener()] },
    { code: "function watch() { window.addEventListener('x', f, { [once]: true }); }", errors: [listener()] },
    { code: "function watchKeys() { window.addEventListener('x', f); }", errors: [listener()] },
    {
      code: "function useA() { useEffect(() => { const start = () => { window.addEventListener('x', f); }; start(); }); }",
      errors: [listener()],
    },
    {
      code: "function watch() { const stop = () => { defer(() => { window.removeEventListener('x', stop); }); }; window.addEventListener('x', stop); }",
      errors: [listener()],
    },
    { code: "function watch() { if (isOff) return; window.addEventListener('x', f); }", errors: [listener()] },
    { code: "function watch() { window.addEventListener('x', f); return undefined; }", errors: [listener()] },
    { code: "function watch() { window.addEventListener('x', f); return null; }", errors: [listener()] },
    {
      code: "function watch() { const stop = () => { window.removeEventListener('x', stop); }; window.addEventListener('x', stop); }",
      errors: [listener()],
    },
    {
      code: "function start() { window.addEventListener('x', f); } function stop() { window.removeEventListener('x', g); }",
      errors: [listener()],
    },
    {
      code: "function start() { window.addEventListener('x', f); } function stop() { window.removeEventListeners('x', f); }",
      errors: [listener()],
    },
    {
      code: "function start() { window.addEventListener('x', f); } function stop() { willremoveEventListener('x', f); }",
      errors: [listener()],
    },
    { code: "function useA() { useEffect(() => { window.addEventListener('x', f); }, []); }", errors: [listener()] },
    {
      code: "function useA() { useEffect(() => { window.addEventListener('x', f); }, []); return value; }",
      errors: [listener()],
    },
    { code: "function A() { React.useLayoutEffect(() => { window.addEventListener('x', f); }); }", errors: [listener()] },
    { code: "function A() { useInsertionEffect(() => { window.addEventListener('x', f); }); }", errors: [listener()] },
    { code: "function reuse() { window.addEventListener('x', f); }", errors: [listener()] },
    { code: "function used() { window.addEventListener('x', f); }", errors: [listener()] },
    {
      code: "function start() { setInterval(tick, 1000); }",
      errors: [{ ...interval("setInterval"), ...at(1, 20, 1, 43) }],
    },
    { code: "function A() { useEffect(() => { window.setInterval(tick, 1000); }); }", errors: [interval("window.setInterval")] },
    { code: "const start = () => { globalThis.setInterval(tick, 1000); };", errors: [interval("globalThis.setInterval")] },
  ],
};

runRuleCases("listener-teardown", listenerTeardown, cases);
