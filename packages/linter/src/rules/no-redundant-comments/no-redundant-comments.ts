import { AST_NODE_TYPES, AST_TOKEN_TYPES, type TSESTree } from "@typescript-eslint/types";
import { parseSync } from "oxc-parser";
import { createRule } from "../../utils/create-rule.ts";

type MessageIds = "commentedCode" | "restatesCode";

const JSDOC_START = "*";
const MAX_RESTATING_WORDS = 6;
/** What may come before a comment on its own line, like the `{` of one in JSX. */
const BLANK = /^[\s{]*$/;
const LOOKS_LIKE_CODE = /[;={]/;
const NOT_PROSE = /[@#:]|\b(?:TODO|FIXME|HACK|NOTE|eslint|oxlint|prettier|biome|istanbul|v8|c8)\b/;
const WORD = /[A-Z]+(?![a-z])|[A-Z]?[a-z]+/g;
const INFLECTION = /(?:ing|ed|es|s|e)$/;
const FILLER = new Set(
  "a an and at by for from in into is it of on or our that the then this to we with function method variable constant const component hook type interface class".split(" "),
);
/** Statements prose doesn't parse as. A lone name or `label: text` does. */
const CODE_STATEMENTS = new Set<string>([
  AST_NODE_TYPES.ClassDeclaration,
  AST_NODE_TYPES.ExportDefaultDeclaration,
  AST_NODE_TYPES.ExportNamedDeclaration,
  AST_NODE_TYPES.ForOfStatement,
  AST_NODE_TYPES.ForStatement,
  AST_NODE_TYPES.FunctionDeclaration,
  AST_NODE_TYPES.IfStatement,
  AST_NODE_TYPES.ImportDeclaration,
  AST_NODE_TYPES.ReturnStatement,
  AST_NODE_TYPES.VariableDeclaration,
]);
const CODE_EXPRESSIONS = new Set<string>([
  AST_NODE_TYPES.AssignmentExpression,
  AST_NODE_TYPES.AwaitExpression,
  AST_NODE_TYPES.CallExpression,
]);

interface CommentGroup {
  first: TSESTree.Comment;
  last: TSESTree.Comment;
  text: string;
}

/** Joins line comments on consecutive lines, since commented-out code spans several. */
function groupComments(comments: TSESTree.Comment[]): CommentGroup[] {
  const groups: CommentGroup[] = [];
  for (const comment of comments) {
    const group = groups.at(-1);
    const isLine = comment.type === AST_TOKEN_TYPES.Line && group?.last.type === AST_TOKEN_TYPES.Line;
    const continues = isLine && group.last.loc.end.line + 1 === comment.loc.start.line;
    if (!continues) groups.push({ first: comment, last: comment, text: comment.value });
    else groups.splice(-1, 1, { ...group, last: comment, text: `${group.text}\n${comment.value}` });
  }
  return groups;
}

function parsesAsCode(code: string): boolean {
  const { program, errors } = parseSync("comment.tsx", code);
  if (errors.length > 0) return false;
  return program.body.some((statement) => {
    if (statement.type === "ExpressionStatement") return CODE_EXPRESSIONS.has(statement.expression.type);
    return CODE_STATEMENTS.has(statement.type);
  });
}

function isCode(text: string): boolean {
  if (!LOOKS_LIKE_CODE.test(text)) return false;
  return parsesAsCode(text) || (/\breturn\b/.test(text) && parsesAsCode(`async function comment() {${text}\n}`));
}

function getStems(text: string): string[] {
  return [...text.matchAll(WORD)]
    .map(([word]) => word.toLowerCase())
    .filter((word) => !FILLER.has(word))
    .map((word) => word.replace(INFLECTION, ""));
}

function restates(text: string, code: string): boolean {
  if (NOT_PROSE.test(text) || [...text.matchAll(/\S+/g)].length > MAX_RESTATING_WORDS) return false;
  const stems = getStems(text);
  const codeStems = new Set(getStems(code));
  return stems.length > 0 && stems.every((stem) => codeStems.has(stem));
}

/** The text of a line, or nothing past the end of the file. */
function getLine(lines: string[], line: number): string {
  return lines.slice(line - 1, line).toString();
}

export const noRedundantComments = createRule<[], MessageIds>({
  name: "no-redundant-comments",
  meta: {
    type: "suggestion",
    docs: {
      category: "maintaining",
      description: "Disallow commented-out code, and comments that only repeat the line below them.",
    },
    messages: {
      commentedCode: "Delete this commented-out code. Git keeps the old version.",
      restatesCode: "This comment repeats the code below it. Delete it, or say why the code is there.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      Program() {
        const { lines } = context.sourceCode;
        const comments = context.sourceCode.getAllComments().filter(({ value }) => !value.startsWith(JSDOC_START));
        for (const { first, last, text } of groupComments(comments)) {
          const loc = { start: first.loc.start, end: last.loc.end };
          if (isCode(text)) {
            context.report({ loc, messageId: "commentedCode" });
            continue;
          }
          const isAlone = BLANK.test(getLine(lines, first.loc.start.line).slice(0, first.loc.start.column));
          if (isAlone && restates(text, getLine(lines, last.loc.end.line + 1))) context.report({ loc, messageId: "restatesCode" });
        }
      },
    };
  },
});
