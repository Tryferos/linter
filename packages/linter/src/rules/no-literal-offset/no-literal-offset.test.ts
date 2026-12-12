import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noLiteralOffset } from "./no-literal-offset.ts";

const offsetError = (value: string) => ({ messageId: "noLiteralOffset", data: { value } }) as const;

const motion = 'import { motion } from "motion/react";';
const motionTokens = "export const motionOffsets = { rise: 12 };";

const cases: RuleCasesFor<typeof noLiteralOffset> = {
  valid: [
    "const point = { x: 12, y: -4 };",
    `${motion} const initial = { y: motionOffsets.rise };`,
    `${motion} const initial = { x: 0, y: -0 };`,
    `${motion} const initial = { y: -rise };`,
    `${motion} const initial = { y: +12 };`,
    `${motion} const initial = { y: "12px" };`,
    `${motion} const initial = { opacity: 0.5, scale: 2 };`,
    `${motion} const initial = { [y]: 12 };`,
    'import { animate } from "animejs"; const initial = { y: 12 };',
    { code: `${motion} const initial = { y: 12 };`, options: [{ properties: ["translateX"] }] },
    { code: `${motion} const initial = { y: 12 };`, options: [{ modules: ["animejs"] }] },
    {
      filename: "src/data/motion.tokens.ts",
      code: `${motion} ${motionTokens} const initial = { y: 12 };`,
      options: [{ allowedFiles: ["motion.tokens.ts"] }],
    },
  ],
  invalid: [
    { code: `${motion} const initial = { y: 12 };`, errors: [{ ...offsetError("12"), ...at(1, 61, 1, 63) }] },
    { code: `${motion} const initial = { x: -4, "y": 8 };`, errors: [offsetError("-4"), offsetError("8")] },
    { code: 'import { m } from "motion/react-m"; const exit = { x: 0.5 };', errors: [offsetError("0.5")] },
    { code: 'import { animate } from "motion"; animate(el, { y: 20 });', errors: [offsetError("20")] },
    { code: 'import * as motion from "motion/react-client"; const a = { x: 1 };', errors: [offsetError("1")] },
    { code: 'import { motion } from "framer-motion"; const a = { y: 3 };', errors: [offsetError("3")] },
    {
      code: 'import { animate } from "animejs"; const a = { translateX: 3, y: 4 };',
      options: [{ properties: ["translateX"], modules: ["animejs"] }],
      errors: [offsetError("3")],
    },
    {
      filename: "src/components/fade.tsx",
      code: `${motion} const initial = { y: 12 };`,
      options: [{ allowedFiles: ["motion.tokens.ts"] }],
      errors: [offsetError("12")],
    },
  ],
};

runRuleCases("no-literal-offset", noLiteralOffset, cases);
