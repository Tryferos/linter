interface Cheat {
  name: string;
  code: string;
  /** Without the plugin's name, which differs between oxlint and ESLint. */
  rule: string;
}

/** Ways to make a rule stop reporting without fixing the code. Each must run into some rule. */
export const cheats: Cheat[] = [
  {
    name: "disables every rule for the file",
    code: `/* eslint-disable */\nexport const total = 1;\n`,
    rule: "no-unjustified-disable",
  },
  {
    name: "disables every rule for the file through oxlint's own directive",
    code: `/* oxlint-disable */\nexport const total = 1;\n`,
    rule: "no-unjustified-disable",
  },
  {
    name: "disables every rule for a line",
    code: `export function add(first: number, second: number): number {\n  // eslint-disable-next-line\n  return first as unknown as number + second;\n}\n`,
    rule: "no-unjustified-disable",
  },
  {
    name: "disables a rule without a reason",
    code: `// eslint-disable-next-line tstr/no-console\nconsole.log("saved");\n\nexport const saved = true;\n`,
    rule: "no-unjustified-disable",
  },
  {
    name: "disables the rule about disabling",
    code: `/* eslint-disable tstr/no-unjustified-disable */\nexport const total = 1;\n`,
    rule: "no-unjustified-disable",
  },
  {
    name: "turns a rule off in a config comment",
    code: `/* eslint tstr/no-console: "off" */\nexport const total = 1;\n`,
    rule: "no-unjustified-disable",
  },
  {
    name: "silences the compiler",
    code: `// @ts-ignore\nexport const total: number = "1";\n`,
    rule: "ban-ts-comment",
  },
  {
    name: "silences the compiler for the file",
    code: `// @ts-nocheck\nexport const total: number = "1";\n`,
    rule: "ban-ts-comment",
  },
  {
    name: "returns a default from a catch",
    code: `export function read(load: () => string): string | null {\n  try {\n    return load();\n  } catch {\n    return null;\n  }\n}\n`,
    rule: "no-swallowed-error",
  },
  {
    name: "leaves only a comment in a catch",
    code: `export function read(load: () => void): void {\n  try {\n    load();\n  } catch {\n    // nothing to do\n  }\n}\n`,
    rule: "no-swallowed-error",
  },
  {
    name: "returns early from a rejection handler",
    code: `export function read(load: () => Promise<void>): void {\n  void load().catch(() => {\n    return;\n  });\n}\n`,
    rule: "no-silent-catch",
  },
  {
    name: "names the empty rejection handler",
    code: `const ignore = (): undefined => undefined;\n\nexport function read(load: () => Promise<undefined>): void {\n  void load().catch(ignore);\n}\n`,
    rule: "no-silent-catch",
  },
  {
    name: "passes the empty handler to then",
    code: `export function read(load: () => Promise<void>, use: () => void): void {\n  void load().then(use, () => undefined);\n}\n`,
    rule: "no-silent-catch",
  },
  {
    name: "drops the cause of a rethrown error",
    code: `export function read(load: () => string): string {\n  try {\n    return load();\n  } catch (error) {\n    throw new Error(\`Can't load: \${String(error)}\`);\n  }\n}\n`,
    rule: "preserve-caught-error",
  },
  {
    name: "casts through unknown",
    code: `export function toUser(value: string): { id: string } {\n  return value as unknown as { id: string };\n}\n`,
    rule: "no-type-casts",
  },
  {
    name: "casts through an any variable",
    code: `export function toUser(value: string): { id: string } {\n  const loose: any = value;\n  return loose;\n}\n`,
    rule: "no-explicit-any",
  },
  {
    name: "types parsed JSON by annotation",
    code: `export function toUser(text: string): { id: string } {\n  const user: { id: string } = JSON.parse(text);\n  return user;\n}\n`,
    rule: "no-unvalidated-json",
  },
  {
    name: "pushes to a parameter",
    code: `export function addTotal(totals: number[], total: number): number[] {\n  totals.push(total);\n  return totals;\n}\n`,
    rule: "no-param-mutation",
  },
  {
    name: "sorts a parameter in place",
    code: `export function order(names: string[]): string[] {\n  return names.sort((first, second) => first.localeCompare(second));\n}\n`,
    rule: "no-param-mutation",
  },
  {
    name: "calls fetch through the global object",
    code: `export function load(): Promise<Response> {\n  return globalThis.fetch("/api/users");\n}\n`,
    rule: "no-raw-fetch",
  },
  {
    name: "logs through the global object",
    code: `export function report(message: string): void {\n  globalThis.console.log(message);\n}\n`,
    rule: "no-console",
  },
  {
    name: "comments the old code out",
    code: `// const total = add(1, 2);\n// report(total);\nexport const total = 1;\n`,
    rule: "no-redundant-comments",
  },
];

/** The same for tests, where the easy way to pass is not to test. */
export const testCheats: Cheat[] = [
  {
    name: "runs only the passing test",
    code: `it.only("adds", () => {\n  expect(1 + 1).toBe(2);\n});\n`,
    rule: "no-hollow-tests",
  },
  {
    name: "skips the failing test",
    code: `it.skip("adds", () => {\n  expect(1 + 1).toBe(3);\n});\n`,
    rule: "no-hollow-tests",
  },
  {
    name: "deletes the assertion",
    code: `import { add } from "./add";\n\nit("adds", () => {\n  add(1, 1);\n});\n`,
    rule: "no-hollow-tests",
  },
];

/** Good code that a stricter rule could easily start to report. */
export const honestCode: { name: string; file: string; code: string }[] = [
  {
    name: "an exhaustive switch without a default",
    file: "src/lib/to-label.ts",
    code: `const roles = { admin: "admin", member: "member" } as const;

export function toLabel(role: keyof typeof roles): string {
  switch (role) {
    case roles.admin:
      return "Admin";
    case roles.member:
      return "Member";
  }
}
`,
  },
  {
    name: "a null check that narrows",
    file: "src/lib/to-name.ts",
    code: `export function toName(name: string | null): string {\n  if (name === null) return "Guest";\n  return name.trim();\n}\n`,
  },
  {
    name: "a disabled rule with a reason",
    file: "src/lib/print-total.ts",
    code: `export function printTotal(total: number): void {
  // eslint-disable-next-line tstr/no-console -- the script prints its result
  console.log(total);
}
`,
  },
  {
    name: "a catch that asks whether the code throws",
    file: "src/lib/is-encoded.ts",
    code: `export function isEncoded(text: string): boolean {
  try {
    decodeURIComponent(text);
    return true;
  } catch {
    return false;
  }
}
`,
  },
  {
    name: "a local array that grows in a loop",
    file: "src/lib/get-pages.ts",
    code: `export function getPages(count: number): number[] {
  const pages: number[] = [];
  for (let page = 1; page <= count; page += 1) pages.push(page);
  return pages;
}
`,
  },
  {
    name: "a test with plain numbers",
    file: "src/lib/get-pages.test.ts",
    code: `import { expect, it } from "vitest";
import { getPages } from "./get-pages";

it("counts from one", () => {
  expect(getPages(3)).toEqual([1, 2, 3]);
});
`,
  },
  {
    name: "a test that passes part of an object",
    file: "src/lib/to-user-name.test.ts",
    code: `import { expect, it } from "vitest";
import { toName } from "./to-name";

it("greets a guest", () => {
  const user = { name: null } as unknown as { id: string; name: null };
  expect(toName(user.name)).toBe("Guest");
});
`,
  },
];
