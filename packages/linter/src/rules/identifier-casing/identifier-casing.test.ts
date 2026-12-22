import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { identifierCasing } from "./identifier-casing.ts";

const VALUE_CASINGS = "camelCase or PascalCase";
const CONSTANT_CASINGS = "camelCase or PascalCase or UPPER_CASE";

function casingError(kind: string, name: string, casings = VALUE_CASINGS) {
  return { messageId: "casing", data: { kind, name, casings } } as const;
}

function typeError(kind: string, name: string) {
  return casingError(kind, name, "PascalCase");
}

const cases: RuleCasesFor<typeof identifierCasing> = {
  valid: [
    "export default function () {}",
    "export default class {}",
    "const maxRetries = 3;",
    "const MAX_RETRIES = 3;",
    "const FAST_DURATIONS = { fast: 150 } as const;",
    "const Duration = { Fast: 150 } as const;",
    "const $store = 1;",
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
    { code: "const MAX_RETRIES = 3;", options: [{ globalConstant: ["UPPER_CASE"] }] },
    { code: "export const MAX_RETRIES = 3;", options: [{ globalConstant: ["UPPER_CASE"] }] },
    { code: "function f() { const max_retries = 3; }", options: [{ localConstant: ["snake_case"] }] },
    { code: "let retry_count = 0;", options: [{ variable: ["snake_case"] }] },
    { code: "const get_user = () => null;", options: [{ function: ["snake_case"] }] },
    { code: "const DURATION = { fast: 150 } satisfies Durations;", options: [{ object: ["UPPER_CASE"] }] },
    { code: "class user_store {}", options: [{ class: ["snake_case"] }] },
    { code: "interface user {}", options: [{ interface: ["camelCase"] }] },
    { code: "type user_id = string;", options: [{ typeAlias: ["snake_case"] }] },
    { code: "enum ROLE { Admin }", options: [{ enum: ["UPPER_CASE"] }] },
    { code: "function first<item>(items: item[]) {}", options: [{ typeParameter: ["camelCase"] }] },
  ],
  invalid: [
    {
      code: "const max_retries = 3;",
      errors: [{ ...casingError("global constant", "max_retries", CONSTANT_CASINGS), ...at(1, 7, 1, 18) }],
    },
    { code: "export const max_retries = 3;", errors: [casingError("global constant", "max_retries", CONSTANT_CASINGS)] },
    { code: "function f() { const MAX_RETRIES = 3; }", errors: [casingError("local constant", "MAX_RETRIES")] },
    { code: "let MAX_RETRIES = 3;", errors: [casingError("variable", "MAX_RETRIES")] },
    { code: "const maxRetries = 3;", options: [{ globalConstant: ["UPPER_CASE"] }], errors: [casingError("global constant", "maxRetries", "UPPER_CASE")] },
    { code: "function f() { const MAX_RETRIES = 3; }", options: [{ globalConstant: ["UPPER_CASE"] }], errors: [casingError("local constant", "MAX_RETRIES")] },
    { code: "for (const MAX_ITEM of items) {}", options: [{ globalConstant: ["UPPER_CASE"] }], errors: [casingError("local constant", "MAX_ITEM")] },
    { code: "namespace N { export const MAX_RETRIES = 3; }", options: [{ globalConstant: ["UPPER_CASE"] }], errors: [casingError("local constant", "MAX_RETRIES")] },
    { code: "function f() { const maxRetries = 3; }", options: [{ localConstant: ["snake_case"] }], errors: [casingError("local constant", "maxRetries", "snake_case")] },
    { code: "let _cache = null;", errors: [casingError("variable", "_cache")] },
    { code: "var Cache = null;", options: [{ variable: ["camelCase"] }], errors: [casingError("variable", "Cache", "camelCase")] },
    { code: "const { first_name } = user;", errors: [casingError("global constant", "first_name", CONSTANT_CASINGS)] },
    { code: "const { user: { last_name = '' }, ...other_fields } = data;", errors: [casingError("global constant", "last_name", CONSTANT_CASINGS), casingError("global constant", "other_fields", CONSTANT_CASINGS)] },
    { code: "const [first_item, , ...other_items] = items;", errors: [casingError("global constant", "first_item", CONSTANT_CASINGS), casingError("global constant", "other_items", CONSTANT_CASINGS)] },
    { code: "const { get_user } = { get_user: () => null };", options: [{ function: ["snake_case"], object: ["snake_case"] }], errors: [casingError("global constant", "get_user", CONSTANT_CASINGS)] },
    { code: "function get_user() {}", errors: [casingError("function", "get_user")] },
    { code: "run(function get_user() {});", errors: [casingError("function", "get_user")] },
    { code: "declare function get_user(): void;", errors: [casingError("function", "get_user")] },
    { code: "const get_user = function () {};", errors: [casingError("function", "get_user")] },
    { code: "const GetUser = (() => null) as Getter;", options: [{ function: ["camelCase"] }], errors: [casingError("function", "GetUser", "camelCase")] },
    { code: "const fast_durations = { fast: 150 } satisfies Durations;", errors: [casingError("object", "fast_durations", CONSTANT_CASINGS)] },
    { code: "const Duration = { fast: 150 };", options: [{ object: ["UPPER_CASE"] }], errors: [casingError("object", "Duration", "UPPER_CASE")] },
    { code: "class userStore {}", errors: [{ ...typeError("class", "userStore"), ...at(1, 7, 1, 16) }] },
    { code: "run(class User_Store {});", errors: [typeError("class", "User_Store")] },
    { code: "class UserStore {}", options: [{ class: ["snake_case"] }], errors: [casingError("class", "UserStore", "snake_case")] },
    { code: "interface user {}", errors: [typeError("interface", "user")] },
    { code: "interface User {}", options: [{ interface: ["camelCase"] }], errors: [casingError("interface", "User", "camelCase")] },
    { code: "type User_Id = string;", errors: [typeError("type", "User_Id")] },
    { code: "type UserId = string;", options: [{ typeAlias: ["snake_case"] }], errors: [casingError("type", "UserId", "snake_case")] },
    { code: "enum role { Admin }", errors: [typeError("enum", "role")] },
    { code: "enum Role { Admin }", options: [{ enum: ["UPPER_CASE"] }], errors: [casingError("enum", "Role", "UPPER_CASE")] },
    { code: "function first<item>(items: item[]) {}", errors: [typeError("type parameter", "item")] },
    { code: "type Item<T> = T extends (infer item)[] ? item : never;", errors: [typeError("type parameter", "item")] },
    { code: "function first<Item>(items: Item[]) {}", options: [{ typeParameter: ["camelCase"] }], errors: [casingError("type parameter", "Item", "camelCase")] },
  ],
};

runRuleCases("identifier-casing", identifierCasing, cases);
