import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { noProcessEnv } from "./no-process-env.ts";

const error = { messageId: "noProcessEnv", data: { allowedFiles: "`environment.ts`" } } as const;

const cases: RuleCasesFor<typeof noProcessEnv> = {
  valid: [
    { filename: "src/environment.ts", code: "export const apiUrl = process.env.API_URL;" },
    { filename: "src/environment.ts", code: "export const mode = import.meta.env.MODE;" },
    { filename: "src/config/env.ts", code: "const { PORT } = process.env;", options: [{ allowedFiles: ["config/env.ts"] }] },
    { filename: "src/app.ts", code: "import { apiUrl } from './environment.ts';" },
    { filename: "src/app.ts", code: "const cwd = process.cwd();" },
    { filename: "src/app.ts", code: "const env = settings.env;" },
  ],
  invalid: [
    { filename: "src/app.ts", code: "const url = process.env.API_URL;", errors: [error] },
    { filename: "src/app.ts", code: "const url = process.env['API_URL'];", errors: [error] },
    { filename: "src/app.ts", code: "const { API_URL } = process.env;", errors: [error] },
    { filename: "src/app.ts", code: "const mode = import.meta.env.MODE;", errors: [error] },
    { filename: "src/my-environment.ts", code: "const url = process.env.API_URL;", errors: [error] },
    {
      filename: "src/environment.ts",
      code: "const url = process.env.API_URL;",
      options: [{ allowedFiles: ["config/env.ts", "env.server.ts"] }],
      errors: [{ messageId: "noProcessEnv", data: { allowedFiles: "`config/env.ts`, `env.server.ts`" } }],
    },
  ],
};

runRuleCases("no-process-env", noProcessEnv, cases);
