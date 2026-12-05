import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/utils";
import { createRule } from "../../utils/create-rule.ts";
import { getNumberLiteral, isInteger } from "../../utils/number-literal.ts";
import { getMemberName, getPropertyKeyName } from "../../utils/static-name.ts";

const DEFAULT_PROPERTIES = ["status", "statusCode"];
const DEFAULT_METHODS = ["status", "sendStatus"];
const EQUALITY_OPERATORS = new Set(["==", "===", "!=", "!=="]);
const MIN_STATUS = 100;
const MAX_STATUS = 599;

export type NoLiteralHttpStatusOptions = {
  /**
   * Object keys that hold an HTTP status.
   * @default ["status", "statusCode"]
   */
  properties?: string[];
  /**
   * Methods whose first argument is an HTTP status.
   * @default ["status", "sendStatus"]
   */
  methods?: string[];
};

type Options = [NoLiteralHttpStatusOptions];
type MessageIds = "noLiteralHttpStatus";

const namesSchema = { type: "array", items: { type: "string" }, uniqueItems: true } as const;

function isHttpStatus(value: number | null): value is number {
  return isInteger(value) && value >= MIN_STATUS && value <= MAX_STATUS;
}

export const noLiteralHttpStatus = createRule<Options, MessageIds>({
  name: "no-literal-http-status",
  meta: {
    type: "suggestion",
    docs: {
      category: "maintaining",
      description: "Disallow numeric HTTP status literals; use named constants from a shared module.",
    },
    messages: {
      noLiteralHttpStatus: "Replace `{{value}}` with a named HTTP status constant from your shared module.",
    },
    schema: [
      {
        type: "object",
        properties: { properties: namesSchema, methods: namesSchema },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ properties = DEFAULT_PROPERTIES, methods = DEFAULT_METHODS }]) {
    const propertyNames = new Set<string | null>(properties);
    const methodNames = new Set<string | null>(methods);

    function isStatusMember(node: TSESTree.Node): boolean {
      if (node.type !== AST_NODE_TYPES.MemberExpression) return false;
      return propertyNames.has(getMemberName(node));
    }

    function reportIfStatus(node: TSESTree.Node): void {
      const value = getNumberLiteral(node);
      if (!isHttpStatus(value)) return;
      context.report({ node, messageId: "noLiteralHttpStatus", data: { value: String(value) } });
    }

    return {
      Property(node) {
        if (!propertyNames.has(getPropertyKeyName(node))) return;
        reportIfStatus(node.value);
      },
      AssignmentExpression(node) {
        if (isStatusMember(node.left)) reportIfStatus(node.right);
      },
      BinaryExpression(node) {
        if (!EQUALITY_OPERATORS.has(node.operator)) return;
        if (isStatusMember(node.left)) reportIfStatus(node.right);
        if (isStatusMember(node.right)) reportIfStatus(node.left);
      },
      SwitchStatement(node) {
        if (!isStatusMember(node.discriminant)) return;
        for (const switchCase of node.cases) {
          if (switchCase.test !== null) reportIfStatus(switchCase.test);
        }
      },
      CallExpression(node) {
        if (node.callee.type !== AST_NODE_TYPES.MemberExpression) return;
        if (!methodNames.has(getMemberName(node.callee))) return;
        const [firstArgument] = node.arguments;
        if (firstArgument !== undefined) reportIfStatus(firstArgument);
      },
    };
  },
});
