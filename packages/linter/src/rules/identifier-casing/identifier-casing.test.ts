import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { identifierCasing } from "./identifier-casing.ts";

function valueError(name: string) {
  return { messageId: "valueCasing", data: { name } } as const;
}

function typeError(name: string) {
  return { messageId: "typeCasing", data: { name } } as const;
}

const cases: RuleCasesFor<typeof identifierCasing> = {
  valid: [
    "export default function () {}",
    "export default class {}",
    "const maxRetries = 3;",
    "const Duration = { Fast: 150 } as const;",
    "function getUser() {}",
    "const user = { first_name: 'Ada' };",
    "const { first_name: firstName } = user;",
    "function save(user_id: string) {}",
    "import { snake_case } from 'library';",
    "class UserStore {}",
    "const Store = class {};",
    "interface User { first_name: string }",
    "type Result<Value> = { value: Value };",
    "type Flags = { [key in Names]: boolean };",
  ],
  invalid: [
    { code: "const MAX_RETRIES = 3;", errors: [{ ...valueError("MAX_RETRIES"), ...at(1, 7, 1, 18) }] },
    { code: "let _cache = null;", errors: [valueError("_cache")] },
    { code: "const { first_name } = user;", errors: [valueError("first_name")] },
    { code: "const { user: { last_name = '' }, ...other_fields } = data;", errors: [valueError("last_name"), valueError("other_fields")] },
    { code: "const [first_item, , ...other_items] = items;", errors: [valueError("first_item"), valueError("other_items")] },
    { code: "function get_user() {}", errors: [valueError("get_user")] },
    { code: "run(function get_user() {});", errors: [valueError("get_user")] },
    { code: "declare function get_user(): void;", errors: [valueError("get_user")] },
    { code: "class userStore {}", errors: [{ ...typeError("userStore"), ...at(1, 7, 1, 16) }] },
    { code: "run(class User_Store {});", errors: [typeError("User_Store")] },
    { code: "interface user {}", errors: [typeError("user")] },
    { code: "type User_Id = string;", errors: [typeError("User_Id")] },
    { code: "enum role { Admin }", errors: [typeError("role")] },
    { code: "function first<item>(items: item[]) {}", errors: [typeError("item")] },
    { code: "type Item<T> = T extends (infer item)[] ? item : never;", errors: [typeError("item")] },
  ],
};

runRuleCases("identifier-casing", identifierCasing, cases);
