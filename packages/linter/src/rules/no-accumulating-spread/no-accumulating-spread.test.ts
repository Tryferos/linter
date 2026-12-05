import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noAccumulatingSpread } from "./no-accumulating-spread.ts";

function error(name: string) {
  return { messageId: "noAccumulatingSpread", data: { name } } as const;
}

const cases: RuleCasesFor<typeof noAccumulatingSpread> = {
  valid: [
    "users.reduce((byId, user) => { byId[user.id] = user; return byId; }, {});",
    "users.reduce((total, user) => total + user.age, 0);",
    "users.reduce((byId, user) => ({ ...defaults, [user.id]: user }), {});",
    "users.reduce((byId, user) => ({ ...user }), {});",
    "users.reduce((byId, user) => ({ ...byId.users }), {});",
    "users.map((user, index) => ({ ...user, index }));",
    "users.reduce(merge, {}); function merge(byId, user) { return { ...byId, [user.id]: user }; }",
    "users.reduce(({ ...byId }, user) => byId, {});",
    "reduce((byId, user) => ({ ...byId }), {});",
    "users.reduce((byId) => [...items.map((byId) => [...byId])], []);",
    "users.reduce(() => [...byId], []);",
    "users.filter((byId, user) => ({ ...byId }));",
    "users.reduce({}, (byId, user) => ({ ...byId }));",
    "let all = []; all = [...all, ...more];",
    "let all = []; for (const user of users) { other = [...all, user]; }",
    "let all = []; for (const user of users) { all = [...other, user]; }",
    "let all = []; for (const user of users) { all.push(...[...all]); }",
    "let all = []; for (const user of users) { const next = [...all, user]; }",
    "let all = []; for (const user of users) { all.items = [...all, user]; }",
    "let all = []; for (const user of users) { all = { list: [...all] }; }",
    "let all = []; for (const user of users) { const add = () => { all = [...all, user]; }; }",
    "const copy = { ...user };",
    "let all = []; for (const user of users) { function add() { all = [...all, user]; } }",
    "users.reducer((all, user) => [...all, user], []);",
    "let all = []; for (const user of users) { all = user; }",
    "let all = []; for (const user of users) { all = [, user]; }",
    "let all = []; for (const user of users) { all = [...all.items, user]; }",
    "let all = []; for (const user of users) { all = [...items, user]; }",
  ],
  invalid: [
    {
      code: "users.reduce((byId, user) => ({ ...byId, [user.id]: user }), {});",
      errors: [{ ...error("byId"), ...at(1, 33, 1, 40) }],
    },
    { code: "users.reduceRight((all, user) => [...all, user], []);", errors: [error("all")] },
    { code: "users.reduce(function (all, user) { return [...all, user]; }, []);", errors: [error("all")] },
    { code: "users.reduce((all, user) => { const next = [...all, user]; return next; }, []);", errors: [error("all")] },
    { code: "this.users.reduce((all, user) => [...all, user], []);", errors: [error("all")] },
    { code: "let all = []; for (const user of users) { all = [...all, user]; }", errors: [error("all")] },
    { code: "let all = {}; for (const key in users) { all = { ...all, [key]: 1 }; }", errors: [error("all")] },
    { code: "let all = []; for (let i = 0; i < 3; i++) { all = [...all, i]; }", errors: [error("all")] },
    { code: "let all = []; while (more()) { if (ok) { all = [...all, next()]; } }", errors: [error("all")] },
    { code: "let all = []; do { all = [...all, next()]; } while (more());", errors: [error("all")] },
    { code: "function run() { let all = []; for (const u of users) all = [...all, u]; return all; }", errors: [error("all")] },
  ],
};

runRuleCases("no-accumulating-spread", noAccumulatingSpread, cases);
