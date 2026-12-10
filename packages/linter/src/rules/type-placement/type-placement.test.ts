import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { typePlacement } from "./type-placement.ts";

const card = "type Props = { title: string }; export function Card({ title }: Props) { return title; }";

function outside(name: string, folder = "types") {
  return { messageId: "typeOutsideFolder", data: { name, folder } } as const;
}

function code(file: string, folder = "types") {
  return { messageId: "codeInTypesFolder", data: { folder, file } } as const;
}

const cases: RuleCasesFor<typeof typePlacement> = {
  valid: [
    { filename: "src/types/trip.ts", code: "export type Trip = { id: string }; export interface Stop { id: string }" },
    { filename: "src/features/trip/types/trip.ts", code: "import type { Id } from './id'; export type Trip = { id: Id };" },
    { filename: "src/types/stop.ts", code: "interface Stop { id: string } type Leg = Stop; export type { Leg };" },
    { filename: "src/types/index.ts", code: "export type { Trip } from './trip';" },
    { filename: "src/components/Card.tsx", code: card },
    { filename: "src/components/Card.tsx", code: "export type Props = { a: 1 }; export const Card = (props: Props) => props.a;" },
    {
      filename: "src/components/Card.tsx",
      code: `${card} type BadgeProps = { a: 1 }; function Badge({ a }: BadgeProps) { return a; }`,
    },
    { filename: "src/components/Card.tsx", code: "import type { Props } from './types/card'; export function Card({ a }: Props) {}" },
    { filename: "src/global.d.ts", code: "type Env = { a: 1 };" },
    { filename: "src/lib/augment.ts", code: "declare module 'x' { interface Options { a: 1 } export type B = 1; }" },
    { filename: "src/lib/trip.test.ts", code: "type Fixture = { a: 1 };" },
    { filename: "lib/trip.ts", code: "type Trip = { a: 1 };" },
    { filename: "src/components/ui/button.tsx", code: "type Variant = 'a';" },
    { filename: "src/legacy/trip.ts", code: "type Trip = 1;", options: [{ ignoredFolders: ["legacy"] }] },
    { filename: "app/lib/trip.ts", code: "type Trip = 1;", options: [{ sourceRoot: "src" }] },
    { filename: "src/models/trip.ts", code: "export type Trip = 1;", options: [{ folder: "models" }] },
    { filename: "src/schemas/trip.ts", code: "export const Trip = S.Struct({}); export type Trip = typeof Trip.Type;" },
    { filename: "src/schemas/trip.ts", code: "const zones = ['a'] as const; export type Zone = (typeof zones)[number];" },
    { filename: "src/schemas/trip.ts", code: "export const Trip = z.object({}); export type Trip = z.infer<typeof Trip>;" },
    { filename: "src/schemas/trip.ts", code: "export function plan() {} export type Plan = ReturnType<typeof plan>;" },
    { filename: "src/schemas/trip.ts", code: "export class Trip {} export type Trips = Array<typeof Trip>;" },
    { filename: "src/schemas/trip.ts", code: "export const a = 1, b = 2; export type B = typeof b;" },
    { filename: "src/schemas/trip.ts", code: "const [a, { b }] = [1, { b: 2 }]; type B = typeof b;" },
  ],
  invalid: [
    { filename: "src/lib/trip.ts", code: "export type Trip = { id: string };", errors: [{ ...outside("Trip"), ...at(1, 13, 1, 17) }] },
    { filename: "src/lib/trip.ts", code: "interface Trip { id: string }", errors: [outside("Trip")] },
    { filename: "src/lib/trip.ts", code: "function plan() { type Step = 1; }", errors: [outside("Step")] },
    { filename: "src/lib/card.ts", code: "type Props = { a: 1 }; export function Card({ a }: Props) {}", errors: [outside("Props")] },
    { filename: "src/hooks/use-trip.ts", code: "type Trip = 1; export const useTrip = () => 1;", errors: [outside("Trip")] },
    { filename: "src/components/Card.tsx", code: `${card} type Size = 'sm';`, errors: [outside("Size")] },
    { filename: "src/components/Card.tsx", code: "type Props = 1; export function Card(props = {}) {}", errors: [outside("Props")] },
    { filename: "src/components/Card.tsx", code: "type Props = 1; export function Card() {}", errors: [outside("Props")] },
    { filename: "src/components/Card.tsx", code: "type Props = 1; export function renderCard(p: Props) {}", errors: [outside("Props")] },
    { filename: "src/components/Card.tsx", code: "type Props = 1; export function Card(p: Props.A) {}", errors: [outside("Props")] },
    { filename: "src/components/Card.tsx", code: "type Props = 1; export function Card(p: Props[]) {}", errors: [outside("Props")] },
    { filename: "src/components/Card.tsx", code: "type Props = 1; export function Card(p) {}", errors: [outside("Props")] },
    { filename: "src/components/Card.tsx", code: "type Props = 1; export function Card([a]: Props) {}", errors: [outside("Props")] },
    { filename: "src/lib/trip.d.ts.ts", code: "type Trip = 1;", errors: [outside("Trip")] },
    {
      filename: "src/types/trip.ts",
      code: "export type Trip = 1;\nexport const trips = [];\nfunction plan() {}",
      errors: [{ ...code("trip.ts"), ...at(2, 1, 2, 25) }, code("trip.ts")],
    },
    { filename: "src/types/trip.ts", code: "export { trips } from './trips';", errors: [code("trip.ts")] },
    { filename: "src/types/trip.ts", code: "export default 1;", errors: [code("trip.ts")] },
    { filename: "src/models/trip.ts", code: "export const trip = 1;", options: [{ folder: "models" }], errors: [code("trip.ts", "models")] },
    { filename: "src/lib/trip.ts", code: "type Trip = 1;", options: [{ folder: "models" }], errors: [outside("Trip", "models")] },
    { filename: "src/lib/trip.ts", code: "import { Trip } from './trip'; type T = typeof Trip.Type;", errors: [outside("T")] },
    { filename: "src/lib/trip.ts", code: "function f() { const x = 1; type X = typeof x; }", errors: [outside("X")] },
    { filename: "src/lib/trip.ts", code: "const x = 1; interface X { a: typeof x }", errors: [outside("X")] },
    { filename: "src/lib/trip.ts", code: "const a = 1; type M = Map<typeof a, typeof a>;", errors: [outside("M")] },
    { filename: "src/lib/trip.ts", code: "const a = 1; type L = Array<1>; type K = Lazy;", errors: [outside("L"), outside("K")] },
    { filename: "src/lib/trip.ts", code: "const [a] = [1]; type A = Lazy;", errors: [outside("A")] },
    { filename: "src/lib/trip.ts", code: "const a = 1; export { a }; type B = typeof b;", errors: [outside("B")] },
    { filename: "src/lib/trip.ts", code: "function a() {} class b {} type C = typeof c;", errors: [outside("C")] },
    { filename: "src/lib/trip.ts", code: "const a = 1; type T = typeof import('./a');", errors: [outside("T")] },
    { filename: "src/lib/trip.ts", code: "const a = 1; type T = typeof this.a;", errors: [outside("T")] },
    { filename: "src/lib/trip.ts", code: "export default class {} type T = { a: 1 }['a'];", errors: [outside("T")] },
    { filename: "src/lib/trip.ts", code: "export default class {} type T = typeof t;", errors: [outside("T")] },
    { filename: "app/lib/trip.ts", code: "type Trip = 1;", options: [{ sourceRoot: "app" }], errors: [outside("Trip")] },
    { filename: "src/legacy/trip.ts", code: "type Trip = 1;", options: [{ ignoredFolders: ["other"] }], errors: [outside("Trip")] },
  ],
};

runRuleCases("type-placement", typePlacement, cases);
