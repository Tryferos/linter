import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noConsole } from "./no-console.ts";

const error = { messageId: "noConsole", data: { allowedFiles: "`logger.ts`" } } as const;

const cases: RuleCasesFor<typeof noConsole> = {
  valid: [
    { filename: "src/lib/logger.ts", code: "export const error = (message: string) => console.error(message);" },
    { filename: "src/lib/log.ts", code: "console.warn('x');", options: [{ allowedFiles: ["lib/log.ts"] }] },
    { filename: "src/users.ts", code: "logger.error('failed');" },
    { filename: "src/users.ts", code: "terminal.console.log('x');" },
    { filename: "src/users.ts", code: "window.alert('x');" },
    { filename: "src/users.ts", code: "const output = console;" },
    { filename: "src/users.ts", code: "const { log } = terminal;" },
    { filename: "src/users.ts", code: "const [first] = console;" },
    { filename: "src/users.ts", code: "let log;" },
    { filename: "src/users.ts", code: "function show(console: Panel) { console.log(1); }" },
    { filename: "src/users.ts", code: "function show(console: Panel) { const { log } = console; }" },
  ],
  invalid: [
    { filename: "src/users.ts", code: "console.log('saved');", errors: [{ ...error, ...at(1, 1, 1, 12) }] },
    { filename: "src/users.ts", code: "console['error']('failed');", errors: [error] },
    { filename: "src/users.ts", code: "const { log } = console;", errors: [{ ...error, ...at(1, 7, 1, 24) }] },
    { filename: "src/users.ts", code: "const { warn } = window.console;", errors: [error] },
    { filename: "src/users.ts", code: "const { log } = console, warn = console.warn;", errors: [error, error] },
    { filename: "src/users.ts", code: "globalThis.console.info('x');", errors: [error] },
    { filename: "src/users.ts", code: "window.console.debug('x');", errors: [error] },
    { filename: "src/users.ts", code: "self.console.table([]);", errors: [error] },
    { filename: "src/my-logger.ts", code: "console.log('x');", errors: [error] },
    {
      filename: "src/lib/logger.ts",
      code: "console.log('x');",
      options: [{ allowedFiles: ["lib/log.ts", "server/log.ts"] }],
      errors: [{ messageId: "noConsole", data: { allowedFiles: "`lib/log.ts`, `server/log.ts`" } }],
    },
  ],
};

runRuleCases("no-console", noConsole, cases);
