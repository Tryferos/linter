import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noSwallowedError } from "./no-swallowed-error.ts";

const error = { messageId: "swallowedError" } as const;

const cases: RuleCasesFor<typeof noSwallowedError> = {
  valid: [
    "try { run(); } catch (error) { logger.error(error); }",
    "try { run(); } catch { showFallback(); }",
    "try { run(); } catch { hasFailed = true; }",
    "try { run(); } catch { throw new Error('No config'); }",
    "try { run(); } catch (error) { throw error; }",
    "function load() { try { return run(); } catch (error) { return { ok: false, error }; } }",
    "function isUrl(text) { try { new URL(text); return true; } catch { return false; } }",
    "function isUrl(text) { try { trim(text); new URL(text); return true; } catch { return false; } }",
    "function fails(text) { try { new URL(text); return false; } catch { return true; } }",
    "try { run(); } finally { stop(); }",
    "try { run(); } catch { try { retry(); } catch (error) { report(error); } }",
  ],
  invalid: [
    { code: "function load() { try { run(); return true; } catch { return true; } }", errors: [error] },
    { code: "function load() { try { run(); return false; } catch { return false; } }", errors: [error] },
    { code: "try { run(); } catch {}", errors: [{ ...error, ...at(1, 16, 1, 24) }] },
    { code: "try { run(); } catch (error) {}", errors: [error] },
    { code: "try { run(); } catch { /* ignore */ }", errors: [error] },
    { code: "function load() { try { return run(); } catch { return null; } }", errors: [error] },
    { code: "function load() { try { return run(); } catch { return false; } }", errors: [error] },
    { code: "function load() { try { run(); return true; } catch { return null; } }", errors: [error] },
    { code: "function load() { try { run(); return true; } catch { return; } }", errors: [error] },
    { code: "function load() { try { run(); return 1; } catch { return false; } }", errors: [error] },
    { code: "function load() { try { run(); return true; } catch {} }", errors: [error] },
    { code: "for (const file of files) { try { run(file); } catch { continue; } }", errors: [error] },
    { code: "try { run(); } catch (error) { try { retry(); } catch { } report(error); }", errors: [error] },
    { code: "try { run(); } catch {} log();", errors: [error] },
  ],
};

runRuleCases("no-swallowed-error", noSwallowedError, cases);
