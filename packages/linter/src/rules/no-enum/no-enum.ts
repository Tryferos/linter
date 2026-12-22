import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { RuleFixer, SourceCode } from "@typescript-eslint/utils/ts-eslint";
import { createRule } from "../../utils/create-rule.ts";

type Options = [];
type MessageIds = "noEnum";

/** An object works like the enum only for string members: numeric ones also map back from value to name. */
function hasOnlyStrings({ body }: TSESTree.TSEnumDeclaration): boolean {
  return body.members.every(
    ({ initializer }) => initializer?.type === AST_NODE_TYPES.Literal && typeof initializer.value === "string",
  );
}

/** `Role.Admin` as a type has no equivalent on an object. */
function isUsedAsNamespace(node: TSESTree.TSEnumDeclaration, sourceCode: Readonly<SourceCode>): boolean {
  return sourceCode
    .getDeclaredVariables(node)
    .flatMap(({ references }) => references)
    .some(({ identifier }) => identifier.parent.type === AST_NODE_TYPES.TSQualifiedName);
}

/** Files that import an exported enum may use it in ways the object doesn't support, so only local ones are fixed. */
function canReplace(node: TSESTree.TSEnumDeclaration, sourceCode: Readonly<SourceCode>): boolean {
  const isLocal = node.parent.type !== AST_NODE_TYPES.ExportNamedDeclaration && !node.declare;
  const hasComments = sourceCode.getCommentsInside(node).length > 0;
  return isLocal && !hasComments && hasOnlyStrings(node) && !isUsedAsNamespace(node, sourceCode);
}

function toObject({ id, body }: TSESTree.TSEnumDeclaration, sourceCode: Readonly<SourceCode>): string {
  const members = body.members.map((member) => `  ${sourceCode.getText(member.id)}: ${sourceCode.getText(member.initializer)},\n`);
  const { name } = id;
  return `const ${name} = {\n${members.join("")}} as const;\ntype ${name} = (typeof ${name})[keyof typeof ${name}];`;
}

export const noEnum = createRule<Options, MessageIds>({
  name: "no-enum",
  meta: {
    type: "suggestion",
    docs: {
      category: "types",
      description: "Disallow TypeScript enums; use an `as const` object or a union type instead.",
    },
    fixable: "code",
    messages: {
      noEnum: "Don't use `enum`. Use an `as const` object with a derived union type, or a plain union type.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    const { sourceCode } = context;
    return {
      TSEnumDeclaration(node) {
        const fix = canReplace(node, sourceCode)
          ? (fixer: RuleFixer) => fixer.replaceText(node, toObject(node, sourceCode))
          : null;
        context.report({ node, messageId: "noEnum", fix });
      },
    };
  },
});
