import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noHollowTests } from "./no-hollow-tests.ts";

const filename = "src/price.test.ts";
const hollow = { messageId: "noAssertion" } as const;

function focused(call: string) {
  return { messageId: "focusedTest", data: { call } } as const;
}

function skipped(call: string) {
  return { messageId: "skippedTest", data: { call } } as const;
}

const cases: RuleCasesFor<typeof noHollowTests> = {
  valid: [
    { filename, code: "it('adds', () => { expect(add(1, 1)).toBe(2); });" },
    { filename, code: "test('adds', function () { assert.equal(add(1, 1), 2); });" },
    { filename, code: "it('adds', () => { fc.assert(property); });" },
    { filename, code: "it('adds', () => request(app).get('/').expect(200));" },
    { filename, code: "test('adds', (t) => { t.is(add(1, 1), 2); });" },
    { filename, code: "it('adds', () => { rows.forEach((row) => { expect(row).toBe(2); }); });" },
    { filename, code: "it.each(rows)('adds', (row) => { expect(row).toBe(2); });" },
    { filename, code: "it('adds', runCase);" },
    { filename, code: "it('adds', () => { total.should.equal(2); });" },
    { filename, code: "it('adds', () => { checkTotal(2); });" },
    { filename, code: "it('adds', () => { verifyTotal(2); });" },
    { filename, code: "submit('order', () => { send(); }); xitem('order', () => { send(); });" },
    { filename, code: "it('adds', () => { if (add(1, 1) !== 2) throw new Error('wrong'); });" },
    { filename, code: "it.todo('adds');" },
    { filename, code: "test.beforeEach(async () => { await start(); });" },
    { filename, code: "describe('add', () => { setup(); });" },
    { filename, code: "it.skipIf(isWindows)('adds', () => { expect(1).toBe(1); });" },
    { filename, code: "items(() => { run(); }); edit.only(); fitness(); exit();" },
    { filename, code: "it('adds', () => { throws(run); });", options: [{ assertions: ["throws"] }] },
    { filename: "src/price.ts", code: "it.only('adds', () => {});" },
  ],
  invalid: [
    { filename: "test/price.ts", code: "it('adds', () => {});", errors: [hollow] },
    { filename, code: "it('adds', () => { add(1, 1); });", errors: [{ ...hollow, ...at(1, 1, 1, 3) }] },
    { filename, code: "it('adds', () => {});", errors: [hollow] },
    { filename, code: "test.concurrent('adds', async () => { await add(1, 1); });", errors: [hollow] },
    { filename, code: "it.each(rows)('adds', (row) => { add(row); });", errors: [hollow] },
    ...["concurrent", "each", "failing", "fails", "for", "runIf", "sequential", "serial", "skipIf"].map((modifier) => ({
      filename,
      code: `it.${modifier}('adds', () => {});`,
      errors: [hollow],
    })),
    { filename, code: "it.skip('adds', () => {});", errors: [skipped("it.skip"), hollow] },
    { filename, code: "it.only('adds', () => {});", errors: [focused("it.only"), hollow] },
    { filename, code: "it.each`a | b`('adds', (row) => { add(row); });", errors: [hollow] },
    { filename, code: "test('adds', (t) => { tt.is(1, 1); });", errors: [hollow] },
    { filename, code: "test('adds', ({ t }) => { t.is(1, 1); });", errors: [hollow] },
    { filename, code: "it('a', () => { expect(1).toBe(1); }); it('b', () => {});", errors: [hollow] },
    { filename, code: "it('a', () => {}); expect(1).toBe(1);", errors: [hollow] },
    { filename, code: "it('a', () => {}); throw new Error('b');", errors: [hollow] },
    { filename, code: "it('a', () => { expect(1).toBe(1); });", options: [{ assertions: ["throws"] }], errors: [hollow] },
    {
      filename,
      code: "it.only('adds', () => { expect(1).toBe(1); });",
      errors: [{ ...focused("it.only"), ...at(1, 1, 1, 8) }],
    },
    { filename, code: "describe.only('add', () => {});", errors: [focused("describe.only")] },
    { filename, code: "test.concurrent.only('adds', run);", errors: [focused("test.concurrent.only")] },
    { filename, code: "it.only.each(rows)('adds', run);", errors: [focused("it.only.each")] },
    { filename, code: "fit('adds', run); fdescribe('add', run);", errors: [focused("fit"), focused("fdescribe")] },
    {
      filename,
      code: "it.skip('adds', () => { expect(1).toBe(1); });",
      errors: [{ ...skipped("it.skip"), ...at(1, 1, 1, 8) }],
    },
    { filename, code: "wrap(it.only('adds', () => { expect(1).toBe(1); }));", errors: [focused("it.only")] },
    { filename, code: "it('a', () => { it('b', () => {}); });", errors: [hollow, hollow] },
    { filename, code: "suite.skip('add', run);", errors: [skipped("suite.skip")] },
    { filename, code: "xit('a', run); xtest('b', run); xdescribe('c', run);", errors: [skipped("xit"), skipped("xtest"), skipped("xdescribe")] },
  ],
};

runRuleCases("no-hollow-tests", noHollowTests, cases);
