import { AST_TOKEN_TYPES, type TSESTree } from "@typescript-eslint/types";
import { createRule } from "../../utils/create-rule.ts";

const DEFAULT_MIN_REASON_LENGTH = 10;
const DIRECTIVE = /^\s*(?<directive>(?:eslint|oxlint)-(?<action>disable|enable)(?<scope>-next-line|-line)?)(?![\w-])(?<rest>.*)/s;
const INLINE_CONFIG = /^\s*eslint\s+["']?[\w@/-]+["']?\s*:/;
const REASON_SEPARATOR = /\s-{2,}\s/;
const OWN_NAME = "tstr/no-unjustified-disable";

export type NoUnjustifiedDisableOptions = {
  /**
   * Shortest reason that counts.
   * @default 10
   */
  minReasonLength?: number;
};

type Options = [NoUnjustifiedDisableOptions];
type MessageIds = "fileWide" | "noRules" | "noReason" | "inlineConfig";

interface Directive {
  comment: TSESTree.Comment;
  name: string;
  isDisable: boolean;
  isFileWide: boolean;
  rules: string[];
  reason: string;
}

function parseDirective(comment: TSESTree.Comment): Directive | null {
  const groups = DIRECTIVE.exec(comment.value)?.groups;
  if (groups === undefined) return null;
  const { directive, action, scope, rest } = groups;
  const [list, reason = ""] = String(rest).split(REASON_SEPARATOR);
  const rules = String(list).split(",").map((rule) => rule.trim()).filter(Boolean);
  return {
    comment,
    name: String(directive),
    isDisable: action === "disable",
    isFileWide: scope === undefined,
    rules,
    reason: reason.trim(),
  };
}

function isInlineConfig({ type, value }: TSESTree.Comment): boolean {
  return type === AST_TOKEN_TYPES.Block && INLINE_CONFIG.test(value);
}

/** The directive would hide a report on its own line, so the report goes on the line above. */
function getLocation({ comment, rules }: Directive): TSESTree.SourceLocation {
  const hidesThisRule = rules.length === 0 || rules.includes(OWN_NAME);
  if (!hidesThisRule) return comment.loc;
  const above = { line: comment.loc.start.line - 1, column: 0 };
  return { start: above, end: above };
}

export const noUnjustifiedDisable = createRule<Options, MessageIds>({
  name: "no-unjustified-disable",
  meta: {
    type: "problem",
    docs: {
      category: "meta",
      description: "Require comments that turn lint rules off to name the rules, give a reason and cover only a few lines.",
    },
    messages: {
      fileWide:
        "`{{directive}}` turns rules off for the rest of the file. Fix the code, or use `{{directive}}-next-line` with a reason on the lines that need it.",
      noRules: "`{{directive}}` turns every rule off. Name the rules, like `{{directive}} no-console -- the CLI prints its result`.",
      noReason: "Say why the rule doesn't apply here: `{{directive}} {{rules}} -- <reason>`. If there is no reason, fix the code.",
      inlineConfig: "This comment changes rules for the whole file. Fix the code, or change the rule in the lint config.",
    },
    schema: [
      {
        type: "object",
        properties: { minReasonLength: { type: "integer", minimum: 1 } },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create(context, [{ minReasonLength = DEFAULT_MIN_REASON_LENGTH }]) {
    function findProblem(directive: Directive, later: Directive[]): MessageIds | null {
      const { isFileWide, rules, reason } = directive;
      if (isFileWide && !later.some(({ isDisable }) => !isDisable)) return "fileWide";
      if (rules.length === 0) return "noRules";
      return reason.length < minReasonLength ? "noReason" : null;
    }

    return {
      Program() {
        const comments = context.sourceCode.getAllComments();
        const directives = comments.map(parseDirective).filter((directive) => directive !== null);
        for (const [index, directive] of directives.entries()) {
          const messageId = directive.isDisable ? findProblem(directive, directives.slice(index + 1)) : null;
          if (messageId === null) continue;
          const data = { directive: directive.name, rules: directive.rules.join(", ") };
          context.report({ loc: getLocation(directive), messageId, data });
        }
        for (const comment of comments.filter(isInlineConfig)) {
          context.report({ loc: comment.loc, messageId: "inlineConfig" });
        }
      },
    };
  },
});
