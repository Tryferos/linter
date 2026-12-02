import { runRuleCases } from "../../../test/run-rule-cases.ts";
import type { RuleCasesFor } from "../../../test/rule-cases.ts";
import { noLiteralDuration } from "./no-literal-duration.ts";

const durationError = (value: string) => ({ messageId: "noLiteralDuration", data: { value } }) as const;

const motionTokens = "export const motion = { fade: { duration: 0.3 } };";

const cases: RuleCasesFor<typeof noLiteralDuration> = {
  valid: [
    "const transition = { duration: Duration.Fast };",
    "setTimeout(close, Duration.Toast);",
    "setTimeout(flush, 0);",
    "useQuery({ queryKey, queryFn, staleTime: Duration.Minute });",
    "const grid = { columns: 300 };",
    "items.slice(0, 300);",
    { filename: "toast.tsx", code: "const toast = <Toast duration={Duration.Toast} />;" },
    { filename: "box.tsx", code: "const box = <Box width={300} />;" },
    { code: "const transition = { duration: 300 };", options: [{ properties: ["wait"] }] },
    { filename: "src/data/motion.tokens.ts", code: motionTokens, options: [{ allowedFiles: ["motion.tokens.ts"] }] },
    {
      filename: "src/data/motion.tokens.ts",
      code: "export const motion = { wait: 300 };",
      options: [{ properties: ["wait"], allowedFiles: ["src/data/motion.tokens.ts"] }],
    },
  ],
  invalid: [
    { code: "const transition = { duration: 300 };", errors: [durationError("300")] },
    { code: "useQuery({ queryKey, queryFn, staleTime: 60000 });", errors: [durationError("60000")] },
    { code: "const options = { delay: 150, timeout: 5000 };", errors: [durationError("150"), durationError("5000")] },
    { code: "animation.duration = 200;", errors: [durationError("200")] },
    { code: "setTimeout(close, 3000);", errors: [durationError("3000")] },
    { code: "window.setInterval(poll, 1000);", errors: [durationError("1000")] },
    { filename: "toast.tsx", code: "const toast = <Toast duration={300} />;", errors: [durationError("300")] },
    { code: "const options = { wait: 300 };", options: [{ properties: ["wait"] }], errors: [durationError("300")] },
    { code: "debounce(save, 500);", options: [{ functions: ["debounce"] }], errors: [durationError("500")] },
    { filename: "src/data/motion.tokens.ts", code: motionTokens, errors: [durationError("0.3")] },
    {
      filename: "src/components/fade.ts",
      code: `${motionTokens} setTimeout(close, 3000);`,
      options: [{ allowedFiles: ["motion.tokens.ts"] }],
      errors: [durationError("0.3"), durationError("3000")],
    },
  ],
};

runRuleCases("no-literal-duration", noLiteralDuration, cases);
