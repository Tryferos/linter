import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noUnvalidatedJson } from "./no-unvalidated-json.ts";

const error = { messageId: "unvalidatedJson" } as const;

const cases: RuleCasesFor<typeof noUnvalidatedJson> = {
  valid: [
    "const user = userSchema.parse(JSON.parse(text));",
    "async function load() { return userSchema.parse(await response.json()); }",
    "const data: unknown = JSON.parse(text);",
    "async function load() { const data: unknown = await response.json(); }",
    "function read(): unknown { return JSON.parse(text); }",
    "async function read(): Promise<unknown> { return response.json(); }",
    "const read = (): unknown => JSON.parse(text);",
    "fetchUser().then((response) => response.json()).then(userSchema.parse);",
    "response.json().then(userSchema.parse);",
    "JSON.stringify(user);",
    "function read() { return Response.json(user); }",
    "function read() { return json(); }",
    "function read() { return response.text(); }",
    "JSON.parse(text);",
  ],
  invalid: [
    { code: "const user = JSON.parse(text);", errors: [{ ...error, ...at(1, 14, 1, 30) }] },
    { code: "return JSON.parse(text);", errors: [error] },
    { code: "const user: User = JSON.parse(text);", errors: [error] },
    { code: "const { name } = JSON.parse(text);", errors: [error] },
    { code: "const { name } = await response.json();", errors: [error] },
    { code: "const name = JSON.parse(text).name;", errors: [error] },
    { code: "const name = (await response.json()).name;", errors: [error] },
    { code: "function read() { return JSON.parse(text); }", errors: [error] },
    { code: "function read(): User { return JSON.parse(text); }", errors: [error] },
    { code: "async function read(): Promise<User> { return response.json(); }", errors: [error] },
    { code: "async function read(): Promise { return response.json(); }", errors: [error] },
    { code: "function read(): Box<unknown> { return JSON.parse(text); }", errors: [error] },
    { code: "const read = () => JSON.parse(text);", errors: [error] },
    { code: "const read = async () => await response.json();", errors: [error] },
  ],
};

runRuleCases("no-unvalidated-json", noUnvalidatedJson, cases);
