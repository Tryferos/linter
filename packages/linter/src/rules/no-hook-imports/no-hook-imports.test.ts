import { resolve } from "node:path";
import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noHookImports } from "./no-hook-imports.ts";

const sourceRoot = resolve("src");
const useTrip = 'import { useTrip } from "@/hooks/use-trip";';

function hookImport(source: string, folder = "lib", hooks = "hooks") {
  return { messageId: "hookImport", data: { folder, source, hooks } } as const;
}

const cases: RuleCasesFor<typeof noHookImports> = {
  valid: [
    "export const total = 1;",
    { filename: resolve("src/hooks/use-card.ts"), code: useTrip, options: [{ sourceRoot }] },
    { filename: resolve("src/components/Card.tsx"), code: useTrip, options: [{ sourceRoot }] },
    { filename: resolve("src/features/trip/index.tsx"), code: useTrip, options: [{ sourceRoot }] },
    { filename: resolve("src/lib/trip/components/Card.tsx"), code: useTrip, options: [{ sourceRoot }] },
    { filename: resolve("src/lib/trip.test.ts"), code: useTrip, options: [{ sourceRoot }] },
    { filename: resolve("other/lib/trip.ts"), code: useTrip, options: [{ sourceRoot }] },
    { filename: resolve("src/lib/trip.ts"), code: 'import type { Trip } from "@/hooks/use-trip";', options: [{ sourceRoot }] },
    { filename: resolve("src/lib/trip.ts"), code: 'import { type Trip } from "@/hooks/use-trip";', options: [{ sourceRoot }] },
    { filename: resolve("src/lib/trip.ts"), code: 'import { format } from "@/lib/format";', options: [{ sourceRoot }] },
    { filename: resolve("src/lib/trip.ts"), code: 'import { create } from "zustand";', options: [{ sourceRoot }] },
    { filename: resolve("src/lib/trip.ts"), code: 'import { useTrip } from "../../hooks/use-trip";', options: [{ sourceRoot }] },
    { filename: resolve("src/lib/trip.ts"), code: 'import { tokens } from "../hooks.tokens";', options: [{ sourceRoot }] },
    { filename: resolve("src/lib/trip.ts"), code: "const trip = import(path);", options: [{ sourceRoot }] },
    { filename: resolve("src/lib/trip.ts"), code: "const trip = import(1);", options: [{ sourceRoot }] },
    { filename: resolve("src/lib/trip.ts"), code: useTrip, options: [{ sourceRoot, folders: { lib: "utils", components: "lib" } }] },
    { filename: resolve("src/lib/trip.ts"), code: useTrip, options: [{ sourceRoot, aliases: { "~/": "src" } }] },
  ],
  invalid: [
    {
      filename: resolve("src/lib/trip.ts"),
      code: useTrip,
      options: [{ sourceRoot }],
      errors: [{ ...hookImport("@/hooks/use-trip"), ...at(1, 25, 1, 43) }],
    },
    {
      filename: resolve("src/data/trip.ts"),
      code: 'import { useTrip, type Trip } from "../hooks/use-trip";',
      options: [{ sourceRoot }],
      errors: [hookImport("../hooks/use-trip", "data")],
    },
    {
      filename: resolve("src/features/landing/lib/globe/controller.ts"),
      code: "import { useTrip } from '@/hooks/use-trip'; const store = import('../../hooks/use-globe');",
      options: [{ sourceRoot }],
      errors: [hookImport("@/hooks/use-trip"), hookImport("../../hooks/use-globe")],
    },
    {
      filename: resolve("src/hooks/trip/lib/format.ts"),
      code: "import useTrip from '../use-trip';",
      options: [{ sourceRoot }],
      errors: [hookImport("../use-trip")],
    },
    {
      filename: resolve("src/utils/trip.ts"),
      code: 'import { useTrip } from "~/stores/use-trip";',
      options: [{ sourceRoot, aliases: { "~/": sourceRoot }, folders: { lib: "utils", hooks: "stores" } }],
      errors: [hookImport("~/stores/use-trip", "utils", "stores")],
    },
    {
      filename: resolve("web/constants/trip.ts"),
      code: 'import * as trip from "@/hooks/use-trip";',
      options: [{ sourceRoot: resolve("web"), folders: { data: "constants", components: "views" } }],
      errors: [hookImport("@/hooks/use-trip", "constants")],
    },
  ],
};

runRuleCases("no-hook-imports", noHookImports, cases);
