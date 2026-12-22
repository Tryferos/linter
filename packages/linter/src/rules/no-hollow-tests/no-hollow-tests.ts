import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";
import { type FunctionNode, isFunction } from "../../utils/functions.ts";
import { globsSchema, matchesAnyGlob } from "../../utils/globs.ts";
import { isInTestFolder, isTestFile } from "../../utils/source-files.ts";
import { getStaticPath } from "../../utils/static-path.ts";

const DEFAULT_ASSERTIONS = ["expect*", "assert*", "should*", "check*", "verify*"];
const FOCUSED = /^(?:(?:it|test|describe|suite)\..*\bonly\b|f(?:it|describe)$)/;
const SKIPPED = /^(?:(?:it|test|describe|suite)\..*\bskip\b|x(?:it|test|describe)$)/;
/** Leaves out `test.beforeEach` and other calls that take a function but run no test. */
const TEST = /^(?:it|test)(?:\.(?:concurrent|each|failing|fails|for|only|runIf|sequential|serial|skip|skipIf))*$/;

export type NoHollowTestsOptions = {
  /**
   * Functions that check something, as globs. A match anywhere in the call counts, like `assert` in `fc.assert`.
   * @default ["expect*", "assert*", "should*", "check*", "verify*"]
   */
  assertions?: string[];
};

type Options = [NoHollowTestsOptions];
type MessageIds = "focusedTest" | "skippedTest" | "noAssertion";

interface OpenTest {
  callback: FunctionNode;
  hasAssertion: boolean;
}

/** `it.each` for `it.each(rows)("adds", …)` and its tagged template form. */
function getRunnerPath(callee: TSESTree.Node): string {
  if (callee.type === AST_NODE_TYPES.CallExpression) return getRunnerPath(callee.callee);
  if (callee.type === AST_NODE_TYPES.TaggedTemplateExpression) return getRunnerPath(callee.tag);
  return getStaticPath(callee);
}

/** The `t` in `test("adds", (t) => t.is(1, 1))`, whose methods are the assertions. */
function isTestContext(path: string, { params: [context] }: FunctionNode): boolean {
  return context?.type === AST_NODE_TYPES.Identifier && path.startsWith(`${context.name}.`);
}

export const noHollowTests = createRule<Options, MessageIds>({
  name: "no-hollow-tests",
  meta: {
    type: "problem",
    docs: {
      category: "tests",
      description: "Disallow tests that can't fail or don't run: without an assertion, focused or skipped.",
    },
    messages: {
      focusedTest: "`{{call}}` keeps every other test in the file from running. Remove the focus.",
      skippedTest: "`{{call}}` turns this test off, so nothing notices when it breaks. Fix the test or delete it.",
      noAssertion: "This test checks nothing, so it passes whatever the code does. Assert the result.",
    },
    schema: [{ type: "object", properties: { assertions: globsSchema }, additionalProperties: false }],
  },
  defaultOptions: [{}],
  create(context, [{ assertions = DEFAULT_ASSERTIONS }]) {
    if (!isTestFile(context.filename) && !isInTestFolder(context.cwd, context.filename)) return {};
    const openTests: OpenTest[] = [];

    function markAssertion(path: string): void {
      const isAssertion = path.split(".").some((name) => matchesAnyGlob(name, assertions));
      for (const test of openTests) test.hasAssertion ||= isAssertion || isTestContext(path, test.callback);
    }

    return {
      ThrowStatement() {
        for (const test of openTests) test.hasAssertion = true;
      },
      CallExpression(node) {
        markAssertion(getStaticPath(node.callee));
        const isChained = node.parent.type === AST_NODE_TYPES.CallExpression && node.parent.callee === node;
        if (isChained) return;
        const call = getRunnerPath(node.callee);
        if (FOCUSED.test(call)) context.report({ node: node.callee, messageId: "focusedTest", data: { call } });
        if (SKIPPED.test(call)) context.report({ node: node.callee, messageId: "skippedTest", data: { call } });
        const callback = node.arguments.find((argument) => isFunction(argument));
        if (TEST.test(call) && callback !== undefined) openTests.push({ callback, hasAssertion: false });
      },
      "CallExpression:exit"(node) {
        const test = openTests.at(-1);
        if (test === undefined || !node.arguments.some((argument) => argument === test.callback)) return;
        openTests.pop();
        if (!test.hasAssertion) context.report({ node: node.callee, messageId: "noAssertion" });
      },
    };
  },
});
