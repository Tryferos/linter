import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";

type MessageIds = "swallowedError";

function returnsLiteral(statement: TSESTree.Statement | undefined, value: boolean): boolean {
  if (statement?.type !== AST_NODE_TYPES.ReturnStatement) return false;
  return statement.argument?.type === AST_NODE_TYPES.Literal && statement.argument.value === value;
}

/** `try { new URL(text); return true; } catch { return false; }` asks whether the code throws, so both are the answer. */
function answersWhetherItThrows({ body, parent }: TSESTree.CatchClause): boolean {
  return [true, false].some(
    (answer) => returnsLiteral(parent.block.body.at(-1), answer) && returnsLiteral(body.body[0], !answer),
  );
}

export const noSwallowedError = createRule<[], MessageIds>({
  name: "no-swallowed-error",
  meta: {
    type: "problem",
    docs: {
      category: "explicit-behavior",
      description: "Disallow `catch` blocks that neither use the error nor do anything about it.",
    },
    messages: {
      swallowedError:
        "This `catch` drops the error, so a failure leaves no trace. Log it, return it, rethrow it with a `cause`, or remove the `try` so it reaches the caller.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    /** The `catch` blocks around the current node in which nothing happened yet. */
    const silentCatches = new Set<TSESTree.CatchClause>();

    function leaveTrace(): void {
      silentCatches.clear();
    }

    function usesError(node: TSESTree.CatchClause): boolean {
      return context.sourceCode.getDeclaredVariables(node).some(({ references }) => references.length > 0);
    }

    return {
      CatchClause(node) {
        silentCatches.add(node);
      },
      AssignmentExpression: leaveTrace,
      CallExpression: leaveTrace,
      ThrowStatement: leaveTrace,
      "CatchClause:exit"(node) {
        const isSilent = silentCatches.delete(node);
        if (!isSilent || usesError(node) || answersWhetherItThrows(node)) return;
        context.report({ node, messageId: "swallowedError" });
      },
    };
  },
});
