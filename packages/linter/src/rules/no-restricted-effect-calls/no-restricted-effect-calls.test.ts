import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noRestrictedEffectCalls } from "./no-restricted-effect-calls.ts";

const fetching = "Fetch with a data library such as TanStack Query, or in the framework's loader or server component.";
const storage = { calls: ["localStorage.getItem", "*.matchMedia"], use: "Read it with useSyncExternalStore." };

function error(call: string, use = fetching) {
  return { messageId: "restrictedEffectCall", data: { call, use } } as const;
}

const cases: RuleCasesFor<typeof noRestrictedEffectCalls> = {
  valid: [
    "fetch('/users');",
    "function load() { return axios.get('/users'); }",
    "const onClick = () => { fetch('/users'); };",
    "useMemo(() => fetch('/users'), []);",
    "useEffect(() => { document.title = 'Users'; }, []);",
    "useEffect(() => { const id = setInterval(tick, 1000); return () => clearInterval(id); }, []);",
    "useEffect(onMount, [fetch('/users')]);",
    "useEffect(() => { apiClient(); }, []);",
    "useEffect(() => { client.fetch('/users'); }, []);",
    "useEffect(() => { fetcher('/users'); }, []);",
    "custom.useEffect(() => { fetch('/users'); }, []);",
    "useEffect(() => { localStorage.getItem('theme'); }, []);",
    { code: "useEffect(() => { fetch('/users'); }, []);", options: [{ restricted: [storage] }] },
  ],
  invalid: [
    { code: "useEffect(() => { fetch('/users'); }, []);", errors: [{ ...error("fetch"), ...at(1, 19, 1, 34) }] },
    { code: "useLayoutEffect(() => { axios.get('/users'); });", errors: [error("axios.get")] },
    { code: "React.useEffect(() => { axios('/users'); });", errors: [error("axios")] },
    { code: "React.useLayoutEffect(function () { ky.post('/users'); });", errors: [error("ky.post")] },
    { code: "useEffect(() => { window.fetch('/a'); globalThis.fetch('/b'); ky('/c'); });", errors: [error("window.fetch"), error("globalThis.fetch"), error("ky")] },
    { code: "useEffect(() => { async function load() { await apiClient.get('/users'); } load(); }, []);", errors: [error("apiClient.get")] },
    { code: "useEffect(() => { if (ready) { fetch('/a').then(() => fetch('/b')); } }, [ready]);", errors: [error("fetch"), error("fetch")] },
    {
      code: "useEffect(() => { localStorage.getItem('theme'); window.matchMedia('(min-width: 1px)'); fetch('/a'); }, []);",
      options: [{ restricted: [storage] }],
      errors: [error("localStorage.getItem", storage.use), error("window.matchMedia", storage.use)],
    },
  ],
};

runRuleCases("no-restricted-effect-calls", noRestrictedEffectCalls, cases);
