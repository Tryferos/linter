import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noLiteralHttpStatus } from "./no-literal-http-status.ts";

const statusError = (value: string) => ({ messageId: "noLiteralHttpStatus", data: { value } }) as const;

const cases: RuleCasesFor<typeof noLiteralHttpStatus> = {
  valid: [
    "return Response.json(body, { status: HttpStatus.NotFound });",
    "res.status(HttpStatus.Created).json(user);",
    "if (response.status === HttpStatus.Ok) {}",
    "const order = { status: 1 };",
    "const order = { status: 'pending' };",
    "const page = { size: 404 };",
    "if (response.ok === 200) {}",
    { code: "const result = { status: 404 };", options: [{ properties: ["httpStatus"] }] },
    { code: "res.status(404);", options: [{ methods: ["code"] }] },
    "const order = { status: 99 };",
    "const order = { status: 600 };",
    "const order = { status: 404.5 };",
    "const order = { status: '404' };",
    "status = 404;",
    "if (404 === count) {}",
    "if (response.status >= 500) {}",
    "switch (code) { case 404: break; }",
    "status(404);",
    "res.status();",
  ],
  invalid: [
    { code: "return Response.json(body, { status: 404 });", errors: [{ ...statusError("404"), ...at(1, 38, 1, 41) }] },
    { code: "new Response(null, { status: 204 });", errors: [statusError("204")] },
    { code: "throw new HttpError({ statusCode: 500 });", errors: [statusError("500")] },
    { code: "res.status(201).json(user);", errors: [statusError("201")] },
    { code: "res.sendStatus(401);", errors: [statusError("401")] },
    { code: "res.statusCode = 302;", errors: [statusError("302")] },
    { code: "if (response.status === 404) {}", errors: [statusError("404")] },
    { code: "if (200 !== response.status) {}", errors: [statusError("200")] },
    { code: "if (response.status == 100) {}", errors: [statusError("100")] },
    { code: "if (response.status != 599) {}", errors: [statusError("599")] },
    {
      code: "switch (response.status) { case 401: break; case 403: break; default: break; }",
      errors: [statusError("401"), statusError("403")],
    },
    {
      code: "const result = { httpStatus: 404 };",
      options: [{ properties: ["httpStatus"] }],
      errors: [statusError("404")],
    },
    { code: "reply.code(404);", options: [{ methods: ["code"] }], errors: [statusError("404")] },
  ],
};

runRuleCases("no-literal-http-status", noLiteralHttpStatus, cases);
