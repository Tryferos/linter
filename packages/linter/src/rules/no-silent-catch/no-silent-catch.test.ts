import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noSilentCatch } from "./no-silent-catch.ts";

const error = { messageId: "silentCatch" } as const;

const cases: RuleCasesFor<typeof noSilentCatch> = {
  valid: [
    "void load().catch((error) => logger.error(error));",
    "void load().catch(() => setFailed(true));",
    "void load().catch(() => { setFailed(true); });",
    "void load().catch(function () { setFailed(true); });",
    "void load().catch(() => void report());",
    "void load().catch(() => !undefined);",
    "void load().catch(() => fallback);",
    "void load().catch(ignore);",
    "void load().catch();",
    "const texture = await load().catch(() => undefined);",
    "const texture = load().catch(() => null);",
    "return load().catch(() => {});",
    "const view = () => load().catch(() => undefined);",
    "!load().catch(() => undefined);",
    "typeof load().catch(() => undefined);",
    "load().then(() => undefined);",
    "load()[method](() => undefined);",
    "catcher(() => undefined);",
    "void load().catch(() => undefined).finally(done);",
  ],
  invalid: [
    { code: "void load().catch(() => undefined);", errors: [{ ...error, ...at(1, 13, 1, 18) }] },
    { code: "load().catch(() => {});", errors: [error] },
    { code: "await load().catch(() => {});", errors: [error] },
    { code: "void load().catch(function () {});", errors: [error] },
    { code: "void load().catch((error) => {});", errors: [error] },
    { code: "void load().catch(() => null);", errors: [error] },
    { code: "void load().catch(() => void 0);", errors: [error] },
    { code: "void load()['catch'](() => undefined);", errors: [error] },
    { code: "async function run() { await load().catch(() => false); }", errors: [error] },
    {
      code: "if (isBrowser) void renderer.compileAsync(scene).catch(() => undefined);",
      errors: [error],
    },
  ],
};

runRuleCases("no-silent-catch", noSilentCatch, cases);
