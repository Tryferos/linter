import type { rules } from "../../src/rules/index.ts";

type Files = Record<string, string>;

export type FixExample = {
  rule: keyof typeof rules;
  /** Files in both versions. */
  shared?: Files;
  /** Breaks the rule. */
  before: Files;
  /** The same code with the fix the rule's message asks for. */
  after: Files;
};

const page = (component: string, usage: string): Files => ({
  "src/app/page.tsx": `import { ${component} } from "@/components/${component}";

export function Page() {
  return ${usage};
}
`,
});

const cardUsers = (file: string): Files => ({
  "src/features/cart/index.tsx": `import { Card } from "@/components/${file}";\n\nexport function Cart() {\n  return <Card />;\n}\n`,
  "src/features/home/index.tsx": `import { Card } from "@/components/${file}";\n\nexport function Home() {\n  return <Card />;\n}\n`,
});

const trip: Files = {
  "src/types/trip.ts": `export type Trip = { id: string; name: string; status: "draft" | "published" };\n`,
};

const user: Files = {
  "src/types/user.ts": `export type User = { id: string; name: string };\n`,
};

export const examples: FixExample[] = [
  {
    rule: "classes-to-component",
    shared: {
      "src/components/ui/scroll-area.tsx": `import type { ReactNode } from "react";

export function ScrollArea({ children }: { children: ReactNode }) {
  return <div className="overflow-y-auto">{children}</div>;
}
`,
      ...page("Feed", "<Feed />"),
    },
    before: { "src/components/Feed.tsx": `export function Feed() {\n  return <div className="overflow-y-auto">News</div>;\n}\n` },
    after: {
      "src/components/Feed.tsx": `import { ScrollArea } from "@/components/ui/scroll-area";

export function Feed() {
  return <ScrollArea>News</ScrollArea>;
}
`,
    },
  },
  {
    rule: "cognitive-complexity",
    before: {
      "src/lib/shipping.ts": `export function getShipping(isMember: boolean, isExpress: boolean, isAbroad: boolean): string {
  if (isMember) {
    if (isExpress) {
      if (isAbroad) return "a";
      return "b";
    }
    if (isAbroad) return "c";
  }
  if (isExpress) {
    if (isAbroad) return "d";
  }
  return isAbroad ? "e" : "f";
}
`,
    },
    after: {
      "src/lib/shipping.ts": `export function getShipping(isMember: boolean, isExpress: boolean, isAbroad: boolean): string {
  if (isMember) return getMemberShipping(isExpress, isAbroad);
  if (isExpress && isAbroad) return "d";
  return isAbroad ? "e" : "f";
}

function getMemberShipping(isExpress: boolean, isAbroad: boolean): string {
  if (isExpress) return isAbroad ? "a" : "b";
  return isAbroad ? "c" : "f";
}
`,
    },
  },
  {
    rule: "concern-folder-size",
    before: {
      "src/components/load/Spinner.tsx": `export function Spinner() {\n  return <p>Loading</p>;\n}\n`,
      "src/app/page.tsx": `import { Spinner } from "@/components/load/Spinner";\n\nexport function Page() {\n  return <Spinner />;\n}\n`,
    },
    after: {
      "src/components/Spinner.tsx": `export function Spinner() {\n  return <p>Loading</p>;\n}\n`,
      ...page("Spinner", "<Spinner />"),
    },
  },
  {
    rule: "file-kind-placement",
    before: {
      "src/components/Price.tsx": `export function formatPrice(price: number): string {
  return price.toFixed(1);
}

export function Price() {
  return <p>{formatPrice(1)}</p>;
}
`,
    },
    after: {
      "src/lib/format-price.ts": `export function formatPrice(price: number): string {\n  return price.toFixed(1);\n}\n`,
      "src/components/Price.tsx": `import { formatPrice } from "@/lib/format-price";

export function Price() {
  return <p>{formatPrice(1)}</p>;
}
`,
    },
  },
  {
    rule: "icon-button-tooltip",
    shared: {
      "src/components/IconX.tsx": `export function IconX() {\n  return <svg aria-hidden="true" />;\n}\n`,
      "src/components/IconButton.tsx": `import type { ReactNode } from "react";

type Props = { tooltip: string; children: ReactNode };

export function IconButton({ tooltip, children }: Props) {
  return (
    <button type="button" title={tooltip}>
      {children}
    </button>
  );
}
`,
    },
    before: {
      "src/components/CloseButton.tsx": `import { IconX } from "@/components/IconX";

export function CloseButton() {
  return (
    <button type="button" aria-label="Close">
      <IconX />
    </button>
  );
}
`,
    },
    after: {
      "src/components/CloseButton.tsx": `import { IconButton } from "@/components/IconButton";
import { IconX } from "@/components/IconX";

export function CloseButton() {
  return (
    <IconButton tooltip="Close">
      <IconX />
    </IconButton>
  );
}
`,
    },
  },
  {
    rule: "icon-size-classes",
    shared: {
      "src/components/IconCheck.tsx": `type Props = { size?: number; className?: string };

export function IconCheck({ size, className }: Props) {
  return <svg aria-hidden="true" width={size} className={className} />;
}
`,
    },
    before: { "src/app/page.tsx": `import { IconCheck } from "@/components/IconCheck";\n\nexport function Page() {\n  return <IconCheck size={1} />;\n}\n` },
    after: page("IconCheck", `<IconCheck className="size-5" />`),
  },
  {
    rule: "identifier-casing",
    before: { "src/data/limits.ts": `export const max_retries = 3;\n` },
    after: { "src/data/limits.ts": `export const maxRetries = 3;\n` },
  },
  {
    rule: "kind-file-names",
    before: { "src/schemas/User.ts": `export const user = { name: "a" };\n` },
    after: { "src/schemas/user.schema.ts": `export const user = { name: "a" };\n` },
  },
  {
    rule: "list-item-children",
    shared: page("Menu", "<Menu />"),
    before: { "src/components/Menu.tsx": `export function Menu() {\n  return (\n    <ul>\n      <div>Home</div>\n    </ul>\n  );\n}\n` },
    after: { "src/components/Menu.tsx": `export function Menu() {\n  return (\n    <ul>\n      <li>Home</li>\n    </ul>\n  );\n}\n` },
  },
  {
    rule: "listener-teardown",
    before: {
      "src/lib/listen.ts": `export function listenToResize(update: () => void): void {\n  window.addEventListener("resize", update);\n}\n`,
    },
    after: {
      "src/lib/listen.ts": `export function listenToResize(update: () => void): () => void {
  window.addEventListener("resize", update);
  return () => {
    window.removeEventListener("resize", update);
  };
}
`,
    },
  },
  {
    rule: "main-component-first",
    shared: page("UserCard", "<UserCard />"),
    before: {
      "src/components/UserCard.tsx": `function Avatar() {\n  return <p>A</p>;\n}\n\nexport function UserCard() {\n  return <Avatar />;\n}\n`,
    },
    after: {
      "src/components/UserCard.tsx": `export function UserCard() {\n  return <Avatar />;\n}\n\nfunction Avatar() {\n  return <p>A</p>;\n}\n`,
    },
  },
  {
    rule: "model-namespace-import",
    shared: {
      ...user,
      "src/models/user.model.ts": `import type { User } from "@/types/user";\n\nexport function isNamed(user: User): boolean {\n  return user.name !== "";\n}\n`,
    },
    before: {
      "src/lib/greet.ts": `import { isNamed } from "@/models/user.model";
import type { User } from "@/types/user";

export function greet(user: User): string {
  return isNamed(user) ? user.name : "you";
}
`,
    },
    after: {
      "src/lib/greet.ts": `import * as userModel from "@/models/user.model";
import type { User } from "@/types/user";

export function greet(user: User): string {
  return userModel.isNamed(user) ? user.name : "you";
}
`,
    },
  },
  {
    rule: "module-boundaries",
    shared: {
      "src/features/cart/index.tsx": `import { round } from "@/lib/round";\n\nexport function Cart() {\n  return <p>{round(1)}</p>;\n}\n`,
      "src/lib/round.ts": `export function round(price: number): number {\n  return Math.round(price);\n}\n`,
    },
    before: {
      "src/features/home/index.tsx": `import { Cart } from "@/features/cart";\n\nexport function Home() {\n  return <Cart />;\n}\n`,
    },
    after: {
      "src/features/home/index.tsx": `import { round } from "@/lib/round";\n\nexport function Home() {\n  return <p>{round(1)}</p>;\n}\n`,
    },
  },
  {
    rule: "named-conditions",
    before: {
      "src/lib/stop.ts": `export function canContinue(count: number, limit: number): boolean {\n  if (count > limit) return false;\n  return true;\n}\n`,
    },
    after: {
      "src/lib/stop.ts": `export function canContinue(count: number, limit: number): boolean {
  const isOverLimit = count > limit;
  if (isOverLimit) return false;
  return true;
}
`,
    },
  },
  {
    rule: "named-conditions",
    shared: {
      "src/types/shape.ts": `export type Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number };\n`,
      "src/data/shape-kinds.ts": `export const shapeKinds = { circle: "circle", square: "square" } as const;\n`,
    },
    before: {
      "src/lib/size.ts": `import { shapeKinds } from "@/data/shape-kinds";
import type { Shape } from "@/types/shape";

export function getSize(shape: Shape): number {
  if (shape.kind === shapeKinds.circle) return shape.radius;
  return shape.side;
}
`,
    },
    after: {
      "src/lib/size.ts": `import { shapeKinds } from "@/data/shape-kinds";
import type { Shape } from "@/types/shape";

export function getSize(shape: Shape): number {
  const isCircle = shape.kind === shapeKinds.circle;
  if (isCircle) return shape.radius;
  return shape.side;
}
`,
    },
  },
  {
    rule: "no-accumulating-spread",
    shared: user,
    before: {
      "src/lib/index-users.ts": `import type { User } from "@/types/user";

export function indexUsers(users: User[]): Partial<Record<string, User>> {
  return users.reduce<Partial<Record<string, User>>>((all, user) => ({ ...all, [user.id]: user }), {});
}
`,
    },
    after: {
      "src/lib/index-users.ts": `import type { User } from "@/types/user";

export function indexUsers(users: User[]): Partial<Record<string, User>> {
  return Object.fromEntries(users.map((user) => [user.id, user]));
}
`,
    },
  },
  {
    rule: "no-accumulating-spread",
    before: {
      "src/lib/get-names.ts": `export function getNames(users: Iterable<string>): string[] {
  let names: string[] = [];
  for (const user of users) names = [...names, user.trim()];
  return names;
}
`,
    },
    after: {
      "src/lib/get-names.ts": `export function getNames(users: Iterable<string>): string[] {
  const names: string[] = [];
  for (const user of users) names.push(user.trim());
  return names;
}
`,
    },
  },
  {
    rule: "no-anonymous-default-export",
    before: { "src/app/page.tsx": `export default () => <main />;\n` },
    after: { "src/app/page.tsx": `export default function Page() {\n  return <main />;\n}\n` },
  },
  {
    rule: "no-barrel-file",
    shared: { "src/components/Card.tsx": `export function Card() {\n  return <p>Card</p>;\n}\n` },
    before: {
      "src/components/index.ts": `export { Card } from "./Card";\n`,
      "src/app/page.tsx": `import { Card } from "@/components";\n\nexport function Page() {\n  return <Card />;\n}\n`,
    },
    after: page("Card", "<Card />"),
  },
  {
    rule: "no-console",
    before: { "src/lib/report.ts": `export function report(error: Error): void {\n  console.error(error);\n}\n` },
    after: {
      "src/lib/logger.ts": `export const logger = {\n  error(error: Error): void {\n    console.error(error);\n  },\n};\n`,
      "src/lib/report.ts": `import { logger } from "@/lib/logger";\n\nexport function report(error: Error): void {\n  logger.error(error);\n}\n`,
    },
  },
  {
    rule: "no-duplicate-sibling-keys",
    shared: page("Watch", `<Watch id="a" />`),
    before: {
      "src/components/Watch.tsx": `type Props = { id: string };

export function Watch({ id }: Props) {
  return (
    <div>
      <p key={id}>Body</p>
      <b key={id}>Face</b>
    </div>
  );
}
`,
    },
    after: {
      "src/components/Watch.tsx": `type Props = { id: string };

export function Watch({ id }: Props) {
  return (
    <div>
      <p key={\`body-\${id}\`}>Body</p>
      <b key={\`face-\${id}\`}>Face</b>
    </div>
  );
}
`,
    },
  },
  {
    rule: "no-else-after-guard",
    before: {
      "src/lib/price.ts": `export function getPrice(isFree: boolean, price: number): number {
  if (isFree) {
    return 0;
  } else {
    return price;
  }
}
`,
    },
    after: {
      "src/lib/price.ts": `export function getPrice(isFree: boolean, price: number): number {\n  if (isFree) return 0;\n  return price;\n}\n`,
    },
  },
  {
    rule: "no-enum",
    before: { "src/data/roles.ts": `export enum Role {\n  Admin = "admin",\n}\n` },
    after: {
      "src/data/roles.ts": `export const Role = {\n  Admin: "admin",\n} as const;\n\nexport type Role = (typeof Role)[keyof typeof Role];\n`,
    },
  },
  {
    rule: "no-hollow-tests",
    shared: {
      "src/lib/add.ts": `export function add(left: number, right: number): number {\n  return left + right;\n}\n`,
    },
    before: {
      "src/lib/add.test.ts": `import { it } from "vitest";\nimport { add } from "./add";\n\nit("adds", () => {\n  add(20, 22);\n});\n`,
    },
    after: {
      "src/lib/add.test.ts": `import { expect, it } from "vitest";\nimport { add } from "./add";\n\nit("adds", () => {\n  expect(add(20, 22)).toBe(42);\n});\n`,
    },
  },
  {
    rule: "no-hook-imports",
    shared: {
      "src/hooks/useName.ts": `import { useState } from "react";\n\nexport function useName(): string {\n  const [name] = useState("a");\n  return name;\n}\n`,
    },
    before: {
      "src/lib/greet.ts": `import { useName } from "@/hooks/useName";\n\nexport function useGreeting(): string {\n  return useName().trim();\n}\n`,
    },
    after: { "src/lib/greet.ts": `export function greet(name: string): string {\n  return name.trim();\n}\n` },
  },
  {
    rule: "no-import-cycle",
    before: {
      "src/lib/money.ts": `import { getTotal } from "@/lib/total";

export function formatTotal(): string {
  return round(getTotal()).toFixed(1);
}

export function round(price: number): number {
  return Math.round(price);
}
`,
      "src/lib/total.ts": `import { round } from "@/lib/money";\n\nexport function getTotal(): number {\n  return round(1);\n}\n`,
    },
    after: {
      "src/lib/money.ts": `import { round } from "@/lib/round";
import { getTotal } from "@/lib/total";

export function formatTotal(): string {
  return round(getTotal()).toFixed(1);
}
`,
      "src/lib/round.ts": `export function round(price: number): number {\n  return Math.round(price);\n}\n`,
      "src/lib/total.ts": `import { round } from "@/lib/round";\n\nexport function getTotal(): number {\n  return round(1);\n}\n`,
    },
  },
  {
    rule: "no-inline-type-operators",
    before: {
      "src/components/Cell.tsx": `type Text<Value> = Value extends Date ? string : Value;

type Props = { text: Text<string> };

export function Cell({ text }: Props) {
  return <p>{text}</p>;
}
`,
    },
    after: {
      "src/types/text.ts": `export type Text<Value> = Value extends Date ? string : Value;\n`,
      "src/components/Cell.tsx": `import type { Text } from "@/types/text";

type Props = { text: Text<string> };

export function Cell({ text }: Props) {
  return <p>{text}</p>;
}
`,
    },
  },
  {
    rule: "no-literal-comparison",
    shared: trip,
    before: {
      "src/lib/is-draft.ts": `import type { Trip } from "@/types/trip";\n\nexport function isDraft(trip: Trip): boolean {\n  return trip.status === "draft";\n}\n`,
    },
    after: {
      "src/data/statuses.ts": `export const statuses = { draft: "draft", published: "published" } as const;\n`,
      "src/lib/is-draft.ts": `import { statuses } from "@/data/statuses";
import type { Trip } from "@/types/trip";

export function isDraft(trip: Trip): boolean {
  return trip.status === statuses.draft;
}
`,
    },
  },
  {
    rule: "no-literal-duration",
    before: { "src/lib/close.ts": `export function closeLater(close: () => void): void {\n  setTimeout(close, 3000);\n}\n` },
    after: {
      "src/data/durations.ts": `const toast = 3000;\n\nexport const durations = { toast } as const;\n`,
      "src/lib/close.ts": `import { durations } from "@/data/durations";\n\nexport function closeLater(close: () => void): void {\n  setTimeout(close, durations.toast);\n}\n`,
    },
  },
  {
    rule: "no-literal-http-status",
    before: { "src/lib/respond.ts": `export function respondNotFound(): Response {\n  return Response.json({}, { status: 404 });\n}\n` },
    after: {
      "src/data/http-status.ts": `const notFound = 404;\n\nexport const httpStatus = { notFound } as const;\n`,
      "src/lib/respond.ts": `import { httpStatus } from "@/data/http-status";

export function respondNotFound(): Response {
  return Response.json({}, { status: httpStatus.notFound });
}
`,
    },
  },
  {
    rule: "no-literal-offset",
    shared: {
      "src/types/motion.d.ts": `declare module "motion/react" {\n  export function Motion(props: { initial: { y: number } }): null;\n}\n`,
    },
    before: { "src/app/page.tsx": `import { Motion } from "motion/react";\n\nexport function Page() {\n  return <Motion initial={{ y: 12 }} />;\n}\n` },
    after: {
      "src/data/offsets.ts": `const rise = 12;\n\nexport const offsets = { rise } as const;\n`,
      "src/app/page.tsx": `import { Motion } from "motion/react";
import { offsets } from "@/data/offsets";

export function Page() {
  return <Motion initial={{ y: offsets.rise }} />;
}
`,
    },
  },
  {
    rule: "no-model-classes",
    shared: user,
    before: { "src/models/user.model.ts": `export class User {\n  name = "a";\n\n  isNamed(): boolean {\n    return this.name !== "";\n  }\n}\n` },
    after: {
      "src/models/user.model.ts": `import type { User } from "@/types/user";\n\nexport function isNamed(user: User): boolean {\n  return user.name !== "";\n}\n`,
    },
  },
  {
    rule: "no-param-mutation",
    before: {
      "src/lib/sort-names.ts": `export function sortNames(names: string[]): string[] {\n  return names.sort((left, right) => left.localeCompare(right));\n}\n`,
    },
    after: {
      "src/lib/sort-names.ts": `export function sortNames(names: string[]): string[] {\n  return names.toSorted((left, right) => left.localeCompare(right));\n}\n`,
    },
  },
  {
    rule: "no-param-mutation",
    shared: { "src/types/options.ts": `export type Options = { retries?: number };\n` },
    before: {
      "src/lib/with-defaults.ts": `import type { Options } from "@/types/options";\n\nexport function withDefaults(options: Options): Options {\n  return Object.assign(options, { retries: 1 });\n}\n`,
    },
    after: {
      "src/lib/with-defaults.ts": `import type { Options } from "@/types/options";\n\nexport function withDefaults(options: Options): Options {\n  return { ...options, retries: 1 };\n}\n`,
    },
  },
  {
    rule: "no-process-env",
    before: { "src/lib/api.ts": `export function getApiUrl(): string {\n  return String(process.env["API_URL"]);\n}\n` },
    after: {
      "src/lib/environment.ts": `export function readVariable(name: string): string {
  const value = process.env[name];
  if (value === undefined) throw new Error(\`Missing \${name}\`);
  return value;
}
`,
      "src/lib/api.ts": `import { readVariable } from "@/lib/environment";\n\nexport function getApiUrl(): string {\n  return readVariable("API_URL");\n}\n`,
    },
  },
  {
    rule: "no-raw-fetch",
    before: { "src/lib/load-users.ts": `export function loadUsers(): Promise<Response> {\n  return fetch("/api/users");\n}\n` },
    after: {
      "src/lib/api-client.ts": `export const apiClient = {\n  get(path: string): Promise<Response> {\n    return fetch(path);\n  },\n};\n`,
      "src/lib/load-users.ts": `import { apiClient } from "@/lib/api-client";\n\nexport function loadUsers(): Promise<Response> {\n  return apiClient.get("/api/users");\n}\n`,
    },
  },
  {
    rule: "no-redundant-comments",
    before: {
      "src/lib/round.ts": `// Round the price\nexport function roundPrice(price: number): number {\n  // return Math.floor(price);\n  return Math.round(price);\n}\n`,
    },
    after: { "src/lib/round.ts": `export function roundPrice(price: number): number {\n  return Math.round(price);\n}\n` },
  },
  {
    rule: "no-restricted-effect-calls",
    before: {
      "src/hooks/useUsers.ts": `import { useEffect } from "react";\n\nexport function useUsers(): void {\n  useEffect(() => {\n    void fetch("/api/users");\n  }, []);\n}\n`,
    },
    after: {
      "src/types/query.d.ts": `declare module "query" {
  export function useQuery(options: { queryKey: string[]; queryFn: () => Promise<Response> }): Response | undefined;
}
`,
      "src/hooks/useUsers.ts": `import { useQuery } from "query";
import { loadUsers } from "@/lib/load-users";

export function useUsers(): Response | undefined {
  return useQuery({ queryKey: ["users"], queryFn: loadUsers });
}
`,
      "src/lib/api-client.ts": `export const apiClient = {\n  get(path: string): Promise<Response> {\n    return fetch(path);\n  },\n};\n`,
      "src/lib/load-users.ts": `import { apiClient } from "@/lib/api-client";\n\nexport function loadUsers(): Promise<Response> {\n  return apiClient.get("/api/users");\n}\n`,
    },
  },
  {
    rule: "no-side-effect-imports",
    before: {
      "src/lib/analytics.ts": `export function startAnalytics(): void {\n  document.title = "a";\n}\n\nstartAnalytics();\n`,
      "src/app/start.ts": `import "@/lib/analytics";\n`,
    },
    after: {
      "src/lib/analytics.ts": `export function startAnalytics(): void {\n  document.title = "a";\n}\n`,
      "src/app/start.ts": `import { startAnalytics } from "@/lib/analytics";\n\nstartAnalytics();\n`,
    },
  },
  {
    rule: "no-silent-catch",
    before: { "src/lib/save.ts": `export function save(job: Promise<void>): void {\n  void job.catch(() => undefined);\n}\n` },
    after: {
      "src/lib/save.ts": `export function save(job: Promise<void>, onError: (error: unknown) => void): void {
  void job.catch((error: unknown) => {
    onError(error);
  });
}
`,
    },
  },
  {
    rule: "no-swallowed-error",
    before: {
      "src/lib/run.ts": `export function run(job: () => string): string | null {\n  try {\n    return job();\n  } catch {\n    return null;\n  }\n}\n`,
    },
    after: {
      "src/lib/run.ts": `export function run(job: () => string): string {
  try {
    return job();
  } catch (error) {
    throw new Error("The job failed", { cause: error });
  }
}
`,
    },
  },
  {
    rule: "no-type-casts",
    shared: user,
    before: { "src/lib/read-user.ts": `import type { User } from "@/types/user";\n\nexport function readUser(value: unknown): User {\n  return value as User;\n}\n` },
    after: {
      "src/lib/read-user.ts": `import type { User } from "@/types/user";

export function readUser(value: unknown): User {
  if (!isUser(value)) throw new TypeError("Not a user");
  return value;
}

function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) return false;
  return "id" in value && typeof value.id === "string" && "name" in value && typeof value.name === "string";
}
`,
    },
  },
  {
    rule: "no-unjustified-disable",
    before: { "src/lib/print.ts": `/* oxlint-disable */\nexport function print(text: string): void {\n  console.log(text);\n}\n` },
    after: {
      "src/lib/print.ts": `export function print(text: string): void {
  // oxlint-disable-next-line tstr/no-console -- this command prints its result
  console.log(text);
}
`,
    },
  },
  {
    rule: "no-unvalidated-json",
    shared: user,
    before: { "src/lib/read-user.ts": `import type { User } from "@/types/user";\n\nexport function readUser(text: string): User {\n  return JSON.parse(text);\n}\n` },
    after: {
      "src/lib/read-user.ts": `import type { User } from "@/types/user";

export function readUser(text: string): User {
  const value: unknown = JSON.parse(text);
  if (!isUser(value)) throw new TypeError("Not a user");
  return value;
}

function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) return false;
  return "id" in value && typeof value.id === "string" && "name" in value && typeof value.name === "string";
}
`,
    },
  },
  {
    rule: "no-utility-types",
    shared: user,
    before: { "src/types/new-user.ts": `import type { User } from "@/types/user";\n\nexport type NewUser = Omit<User, "id">;\n` },
    after: { "src/types/new-user.ts": `export type NewUser = { name: string };\n` },
  },
  {
    rule: "prefer-ui-primitives",
    shared: {
      "src/components/ui/button.tsx": `import type { ReactNode } from "react";

export function Button({ children }: { children: ReactNode }) {
  return <button type="button">{children}</button>;
}
`,
      ...page("Save", "<Save />"),
    },
    before: { "src/components/Save.tsx": `export function Save() {\n  return <button type="button">Save</button>;\n}\n` },
    after: {
      "src/components/Save.tsx": `import { Button } from "@/components/ui/button";\n\nexport function Save() {\n  return <Button>Save</Button>;\n}\n`,
    },
  },
  {
    rule: "preferred-apis",
    before: { "src/lib/id.ts": `export function createId(): string {\n  return String(Math.random());\n}\n` },
    after: { "src/lib/id.ts": `export function createId(): string {\n  return crypto.randomUUID();\n}\n` },
  },
  {
    rule: "props-above-component",
    shared: page("UserCard", `<UserCard name="a" />`),
    before: { "src/components/UserCard.tsx": `export function UserCard({ name }: { name: string }) {\n  return <p>{name}</p>;\n}\n` },
    after: {
      "src/components/UserCard.tsx": `type Props = { name: string };\n\nexport function UserCard({ name }: Props) {\n  return <p>{name}</p>;\n}\n`,
    },
  },
  {
    rule: "root-config-without-rules",
    before: { "eslint.config.ts": `export default [{ rules: { "no-console": "error" } }];\n` },
    after: {
      "lint/logging.ts": `export const logging = { rules: { "no-console": "error" } };\n`,
      "eslint.config.ts": `import { logging } from "./lint/logging";\n\nconst config = [logging];\n\nexport default config;\n`,
    },
  },
  {
    rule: "shared-component-names",
    before: {
      "src/components/Card.tsx": `export function Card() {\n  return <p>Card</p>;\n}\n`,
      ...cardUsers("Card"),
    },
    after: {
      "src/components/Card.shared.tsx": `export function Card() {\n  return <p>Card</p>;\n}\n`,
      ...cardUsers("Card.shared"),
    },
  },
  {
    rule: "single-use-file-grouping",
    shared: { "src/components/Card.tsx": `export function Card() {\n  return <p>Card</p>;\n}\n` },
    before: {
      "src/components/Header.tsx": `import { Logo } from "@/components/Logo";\n\nexport function Header() {\n  return <Logo />;\n}\n`,
      "src/components/Logo.tsx": `export function Logo() {\n  return <p>Logo</p>;\n}\n`,
    },
    after: {
      "src/components/header/Header.tsx": `import { Logo } from "@/components/header/Logo";\n\nexport function Header() {\n  return <Logo />;\n}\n`,
      "src/components/header/Logo.tsx": `export function Logo() {\n  return <p>Logo</p>;\n}\n`,
    },
  },
  {
    rule: "type-placement",
    before: {
      "src/lib/describe-trip.ts": `type Trip = { name: string };\n\nexport function describeTrip(trip: Trip): string {\n  return trip.name;\n}\n`,
    },
    after: {
      "src/types/trip.ts": `export type Trip = { name: string };\n`,
      "src/lib/describe-trip.ts": `import type { Trip } from "@/types/trip";\n\nexport function describeTrip(trip: Trip): string {\n  return trip.name;\n}\n`,
    },
  },
];
