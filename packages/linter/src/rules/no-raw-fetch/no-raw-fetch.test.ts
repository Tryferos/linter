import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noRawFetch } from "./no-raw-fetch.ts";

const error = { messageId: "noRawFetch", data: { allowedFiles: "`api-client.ts`" } } as const;

const cases: RuleCasesFor<typeof noRawFetch> = {
  valid: [
    { filename: "src/lib/api-client.ts", code: "export const get = (url: string) => fetch(url);" },
    { filename: "src/lib/http.ts", code: "fetch('/users');", options: [{ allowedFiles: ["lib/http.ts"] }] },
    { filename: "src/users.ts", code: "apiClient.get('/users');" },
    { filename: "src/users.ts", code: "queryClient.fetch('/users');" },
    { filename: "src/users.ts", code: "get('/users');" },
    { filename: "src/users.ts", code: "window.alert('/users');" },
    { filename: "src/users.ts", code: "createClient()('/users');" },
    { filename: "src/users.ts", code: "app.window.fetch('/users');" },
    { filename: "src/users.ts", code: "function load(fetch: Load) { return fetch('/users'); }" },
    { filename: "src/users.ts", code: "function load(fetch: Load) { return () => fetch('/users'); }" },
    { filename: "src/users.ts", code: "import { fetch } from './api'; fetch('/users');" },
  ],
  invalid: [
    { filename: "src/users.ts", code: "await fetch('/users');", errors: [{ ...error, ...at(1, 7, 1, 22) }] },
    { filename: "src/users.ts", code: "window.fetch('/users');", errors: [error] },
    { filename: "src/users.ts", code: "globalThis.fetch('/users');", errors: [error] },
    { filename: "src/users.ts", code: "self.fetch('/users');", errors: [error] },
    { filename: "src/users.ts", code: "window['fetch']('/users');", errors: [error] },
    {
      filename: "src/lib/api-client.ts",
      code: "fetch('/users');",
      options: [{ allowedFiles: ["lib/http.ts"] }],
      errors: [{ messageId: "noRawFetch", data: { allowedFiles: "`lib/http.ts`" } }],
    },
  ],
};

runRuleCases("no-raw-fetch", noRawFetch, cases);
