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
    "if ('id' in trip) publish();",
    "if (error instanceof TypeError) report();",
    "if (typeof value === 'string') print(value);",
    "if ('string' === typeof value) print(value);",
    "if (node.parent.type === types.call) visit(node.parent);",
    "if (types.call !== node.parent.type) return;",
    "let shape = first; shape = shape.next; if (shape.kind === kinds.circle) draw(shape);",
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
    { code: "let shape = first; if (shape.kind === kinds.circle) draw(shape);", errors: [error] },
    { code: "function draw(shape) { if (shape.kind === kinds.circle) fill(shape); }", errors: [error] },
    { code: "if (getShape().kind === circle) fill();", errors: [error] },
    { code: "if (trip.days.count > limit) stop();", errors: [error] },
    { code: "if (-value === limit) stop();", errors: [error] },
  ],
};

runRuleCases("named-conditions", namedConditions, cases);
