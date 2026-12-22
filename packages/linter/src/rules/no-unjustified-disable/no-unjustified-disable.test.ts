import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { noUnjustifiedDisable } from "./no-unjustified-disable.ts";

const line = "eslint-disable-next-line";

function error(messageId: "fileWide" | "noRules", directive: string) {
  return { messageId, data: { directive } } as const;
}

function noReason(directive: string, rules: string) {
  return { messageId: "noReason", data: { directive, rules } } as const;
}

const cases: RuleCasesFor<typeof noUnjustifiedDisable> = {
  valid: [
    `// ${line} no-console -- the CLI prints its result\nrun();`,
    `// ${line} no-console, no-alert --- the CLI prints its result\nrun();`,
    "// oxlint-disable-next-line no-console -- the CLI prints its result\nrun();",
    "run(); // eslint-disable-line no-console -- the CLI prints its result",
    "/* eslint-disable no-console -- the CLI prints its result */\nrun();\n/* eslint-enable no-console */",
    "/* eslint-enable no-console */",
    "// eslint-disabled for now",
    "// how to use eslint-disable",
    "// eslint no-console: off",
    "/* about eslint no-console: off */",
    { code: `// ${line} no-console -- CLI\nrun();`, options: [{ minReasonLength: 3 }] },
  ],
  invalid: [
    {
      code: "run();\nrun();\n/* eslint-disable no-console -- the CLI prints its result */\nrun();",
      errors: [{ ...error("fileWide", "eslint-disable"), ...at(3, 1, 3, 61) }],
    },
    { code: "run();\nrun();\n/* eslint-disable */\nrun();", errors: [{ ...error("fileWide", "eslint-disable"), ...at(2, 1, 2, 1) }] },
    { code: "run();\n/* oxlint-disable */\nrun();", errors: [{ ...error("fileWide", "oxlint-disable"), ...at(1, 1, 1, 1) }] },
    {
      code: "run();\n/* eslint-disable tstr/no-unjustified-disable */\nrun();",
      errors: [{ ...error("fileWide", "eslint-disable"), ...at(1, 1, 1, 1) }],
    },
    {
      code: "/* eslint-enable */\n/* eslint-disable no-console -- the CLI prints */\nrun();",
      errors: [error("fileWide", "eslint-disable")],
    },
    {
      code: "/* eslint-disable no-console -- the CLI prints */\nrun();\n/* eslint-disable no-alert -- the CLI prints */",
      errors: [error("fileWide", "eslint-disable"), error("fileWide", "eslint-disable")],
    },
    { code: `run();\n// ${line}\nrun();`, errors: [{ ...error("noRules", line), ...at(1, 1, 1, 1) }] },
    { code: `run();\n// ${line} -- the CLI prints its result\nrun();`, errors: [error("noRules", line)] },
    { code: "run();\nrun(); // oxlint-disable-line", errors: [error("noRules", "oxlint-disable-line")] },
    { code: "run();\n/* eslint-disable */\nrun();\n/* eslint-enable */", errors: [error("noRules", "eslint-disable")] },
    { code: `// ${line} no-console\nrun();`, errors: [{ ...noReason(line, "no-console"), ...at(1, 1, 1, 39) }] },
    { code: `// ${line} no-console,no-alert -- why\nrun();`, errors: [noReason(line, "no-console, no-alert")] },
    {
      code: `// ${line} no-console -- the CLI prints\nrun();`,
      options: [{ minReasonLength: 30 }],
      errors: [noReason(line, "no-console")],
    },
    { code: `// ${line} no-console -- the CLI       \nrun();`, errors: [noReason(line, "no-console")] },
    { code: `//${line} no-console\nrun();`, errors: [noReason(line, "no-console")] },
    { code: "/*eslint no-console:off*/\nrun();", errors: [{ messageId: "inlineConfig" }] },
    { code: "/* eslint  no-console : off */\nrun();", errors: [{ messageId: "inlineConfig" }] },
    { code: "/* eslint no-console: off */\nrun();", errors: [{ messageId: "inlineConfig", ...at(1, 1, 1, 29) }] },
    { code: '/* eslint "tstr/no-enum": "off" */\nrun();', errors: [{ messageId: "inlineConfig" }] },
  ],
};

runRuleCases("no-unjustified-disable", noUnjustifiedDisable, cases);
