import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { noRawFetch } from "./no-raw-fetch.ts";

const error = { messageId: "noRawFetch", data: { allowedFiles: "`api-client.ts`" } } as const;

const cases: RuleCasesFor<typeof noRawFetch> = {
  valid: [
    { filename: "src/lib/api-client.ts", code: "export const get = (url: string) => fetch(url);" },
    { filename: "src/lib/http.ts", code: "fetch('/users');", options: [{ allowedFiles: ["lib/http.ts"] }] },
    { filename: "src/users.ts", code: "apiClient.get('/users');" },
    { filename: "src/users.ts", code: "queryClient.fetch('/users');" },
  ],
  invalid: [
    { filename: "src/users.ts", code: "await fetch('/users');", errors: [error] },
    { filename: "src/users.ts", code: "window.fetch('/users');", errors: [error] },
    { filename: "src/users.ts", code: "globalThis.fetch('/users');", errors: [error] },
    {
      filename: "src/lib/api-client.ts",
      code: "fetch('/users');",
      options: [{ allowedFiles: ["lib/http.ts"] }],
      errors: [{ messageId: "noRawFetch", data: { allowedFiles: "`lib/http.ts`" } }],
    },
  ],
};

runRuleCases("no-raw-fetch", noRawFetch, cases);
