import { runRuleCases } from "../../../test/run-rule-cases.ts";
import { at, type RuleCasesFor } from "../../../test/rule-cases.ts";
import { namedConditions } from "./named-conditions.ts";

const error = { messageId: "nameCondition" } as const;

const cases: RuleCasesFor<typeof namedConditions> = {
  valid: [
    "const isDraft = trip.status === statuses.draft; if (isDraft) publish();",
    "if (isDraft && hasTitle) publish();",
    "if (trip === null) return;",
    "if (null !== trip) publish();",
    "if (trip == undefined) return;",
    "if (trip != null) render();",
    "if (undefined === trip) return;",
    "if (items.length === 0) return;",
    "if (0 !== items['length']) render();",
    "if (!isReady || trip !== null) wait();",
    "if (count + offset) render();",
    "if (-count) render();",
    "if (typeof trip) render();",
    "while (count < limit) count++;",
    "const isOver = count > limit ? stop() : go();",
  ],
  invalid: [
    { code: "if (trip.status === statuses.draft) publish();", errors: [{ ...error, ...at(1, 5, 1, 35) }] },
    { code: "if (count !== total) wait();", errors: [error] },
    { code: "if (count == total) wait();", errors: [error] },
    { code: "if (count != total) wait();", errors: [error] },
    { code: "if (count < limit) wait();", errors: [error] },
    { code: "if (count > limit) stop();", errors: [error] },
    { code: "if (count <= limit) wait();", errors: [error] },
    { code: "if (count >= limit) stop();", errors: [error] },
    { code: "if ('id' in trip) publish();", errors: [error] },
    { code: "if (error instanceof TypeError) report();", errors: [error] },
    { code: "if (isReady && count > limit) stop();", errors: [error] },
    { code: "if (count > limit || isDone) stop();", errors: [error] },
    { code: "if (!(count > limit)) wait();", errors: [error] },
    { code: "if (items.length === 1) render();", errors: [error] },
    { code: "if (items.size === 0) render();", errors: [error] },
    { code: "if (items[length] === 0) render();", errors: [error] },
    { code: "if (0 === items.size) render();", errors: [error] },
    { code: "if (items.length > 0) render();", errors: [error] },
    { code: "if (trip > null) render();", errors: [error] },
    { code: "if (trip === empty) render();", errors: [error] },
    { code: "if (trip === 'null') render();", errors: [error] },
    { code: "if (count > limit) stop(); else if (count === limit) slow();", errors: [error, error] },
  ],
};

runRuleCases("named-conditions", namedConditions, cases);
