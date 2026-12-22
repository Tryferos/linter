import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noRedundantComments } from "./no-redundant-comments.ts";

const code = { messageId: "commentedCode" } as const;
const restates = { messageId: "restatesCode" } as const;

const cases: RuleCasesFor<typeof noRedundantComments> = {
  valid: [
    "// Stripe rounds half up, so we do the same\nconst total = round(price);",
    "/** The user's price. */\nconst userPrice = 1;",
    "/** const total = 1; */\nconst price = 1;",
    "// TODO: total price\nconst totalPrice = 1;",
    "// @ts-expect-error total\nconst total = 1;",
    "// https://total.com\nconst total = 'https://total.com';",
    "// total: price\nconst total = price;",
    "// total #42\nconst total = 42;",
    "const total = 1; // total\nconst price = total;",
    "// the\nconst the = 1;",
    "// total\n",
    "//user price before tax after discount fee\nconst userPriceBeforeTaxAfterDiscountFee = 1;",
    "// user price before tax and after the discount\nconst userPriceBeforeTaxAfterDiscount = 1;",
    "// see render()\nconst view = 1;",
    "// a = b in most browsers; not in Safari\nconst view = 1;",
    "// label;\nconst view = 1;",
    "// total = price\n// which holds for every order\nconst view = 1;",
    "// eslint-disable-next-line no-console\nconst eslintDisableNextLineNoConsole = 1;",
    "/** Total. */\nconst total = 1;",
    "// const total =\n/* 1; */\nconst view = 1;",
    "// const total;\nconst view = 1;",
    "// save(user)\nconst view = 1;",
    "// total before tax\nconst total = 1;",
    "// a user price before any tax or fee\nconst userPriceBeforeAnyTaxOrFee = 1;",
    "// prettier-ignore\nconst prettierIgnore = 1;",
  ],
  invalid: [
    { code: "// const total = price * 2;\nconst view = 1;", errors: [{ ...code, ...at(1, 1, 1, 28) }] },
    { code: "// if (isOpen) {\n//   close();\n// }\nconst view = 1;", errors: [{ ...code, ...at(1, 1, 3, 5) }] },
    { code: "// const total: number = 1;\nconst view = 1;", errors: [code] },
    { code: "// user price before tax and fee\nconst userPriceBeforeTaxAndFee = 1;", errors: [restates] },
    { code: "// get the URL\nconst link = getUrl();", errors: [restates] },
    { code: "const view = <ul>\n{  /* user row */}\n<UserRow /></ul>;", filename: "file.tsx", errors: [restates] },
    { code: "/* render(view); */\nconst view = 1;", errors: [code] },
    { code: "// total = price;\nconst view = 1;", errors: [code] },
    { code: "// await save(user);\nconst view = 1;", errors: [code] },
    { code: "// return total;\nconst view = 1;", errors: [code] },
    { code: "// import { a } from './a';\nconst view = 1;", errors: [code] },
    { code: "// export const a = 1;\nconst view = 1;", errors: [code] },
    { code: "// export default { a: 1 };\nconst view = 1;", errors: [code] },
    { code: "// for (const a of b) { c(a); }\nconst view = 1;", errors: [code] },
    { code: "// for (let a = 0; a < b; a++) { c(a); }\nconst view = 1;", errors: [code] },
    { code: "// function a() { return 1; }\nconst view = 1;", errors: [code] },
    { code: "// class A { b = 1; }\nconst view = 1;", errors: [code] },
    { code: "const view = 1; // const total = 1;", errors: [code] },
    { code: "// a;\n// b();\n\n// c;\nconst view = 1;", errors: [{ ...code, ...at(1, 1, 2, 8) }] },
    { code: "// Get the user\nconst user = getUser();", errors: [{ ...restates, ...at(1, 1, 1, 16) }] },
    { code: "// Fetching users\nfetchUsers();", errors: [restates] },
    { code: "  // user id\n  const userId = 1;", errors: [restates] },
    { code: "/* URL parser */\nconst parseURL = parser;", errors: [restates] },
    { code: "const a = 1;\n\n// Total price\nconst totalPrice = a;", errors: [restates] },
  ],
};

runRuleCases("no-redundant-comments", noRedundantComments, cases);
