import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noProcessEnv } from "./no-process-env.ts";

const error = { messageId: "noProcessEnv", data: { allowedFiles: "`environment.ts`" } } as const;

function noDefault(name: string) {
  return { messageId: "noDefault", data: { name } } as const;
}

const cases: RuleCasesFor<typeof noProcessEnv> = {
  valid: [
    { filename: "src/environment.ts", code: "export const apiUrl = process.env.API_URL;" },
    { filename: "src/environment.ts", code: "export const mode = import.meta.env.MODE;" },
    { filename: "src/config/env.ts", code: "const { PORT } = process.env;", options: [{ allowedFiles: ["config/env.ts"] }] },
    { filename: "src/app.ts", code: "import { apiUrl } from './environment.ts';" },
    { filename: "src/app.ts", code: "const cwd = process.cwd();" },
    { filename: "src/app.ts", code: "const env = settings.env;" },
    { filename: "src/environment.ts", code: "export const isDebug = process.env.DEBUG && true;" },
    { filename: "src/environment.ts", code: "export const port = settings.PORT ?? 3000;" },
    { filename: "src/environment.ts", code: "const { PORT } = process.env;" },
    { filename: "src/environment.ts", code: "const { PORT = 3000 } = settings;" },
    { filename: "src/environment.ts", code: "export const port = value ?? 3000;" },
    { filename: "src/environment.ts", code: "export const port = process.config.PORT ?? 3000;" },
    { filename: "src/environment.ts", code: "const { PORT = 3000 } = process.config;" },
    { filename: "src/environment.ts", code: "const env = process.env;" },
    { filename: "src/environment.ts", code: "const { PORT, ...rest } = process.env;" },
    { filename: "src/environment.ts", code: "const { [key]: value = 'x' } = process.env;" },
    { filename: "src/environment.ts", code: "for (const { PORT = 3000 } of servers) {}" },
    { filename: "src/app.ts", code: "const env = config.settings.env;" },
    { filename: "src/app.ts", code: "function Server() { return new.target.env; }" },
  ],
  invalid: [
    { filename: "src/environment.ts", code: "const port = process.env.PORT ?? '3000';", errors: [{ ...noDefault("PORT"), ...at(1, 14, 1, 40) }] },
    { filename: "src/environment.ts", code: "const url = process.env['API_URL'] || 'x';", errors: [noDefault("API_URL")] },
    { filename: "src/environment.ts", code: "const mode = import.meta.env.MODE ?? 'dev';", errors: [noDefault("MODE")] },
    {
      filename: "src/environment.ts",
      code: "const { PORT = '3000', HOST, MODE = 'dev' } = process.env;",
      errors: [noDefault("PORT"), noDefault("MODE")],
    },
    { filename: "src/app.ts", code: "const url = process.env.API_URL;", errors: [{ ...error, ...at(1, 13, 1, 24) }] },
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
