import type { ESLintUtils } from "@typescript-eslint/utils";

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export interface CaseError<MessageIds extends string> {
  messageId: MessageIds;
  data?: Record<string, string>;
  line?: number;
  column?: number;
  endLine?: number;
  endColumn?: number;
}

export interface ValidCase<Options extends JsonValue[]> {
  code: string;
  options?: Options;
  filename?: string;
}

export interface InvalidCase<MessageIds extends string, Options extends JsonValue[]> extends ValidCase<Options> {
  errors: CaseError<MessageIds>[];
  output?: string | null;
}

export interface RuleCases<MessageIds extends string, Options extends JsonValue[]> {
  valid: (string | ValidCase<Options>)[];
  invalid: InvalidCase<MessageIds, Options>[];
}

export type RuleCasesFor<Rule> = RuleCases<
  Extract<ESLintUtils.InferMessageIdsTypeFromRule<Rule>, string>,
  Extract<ESLintUtils.InferOptionsTypeFromRule<Rule>, JsonValue[]>
>;

export function at(line: number, column: number, endLine: number, endColumn: number) {
  return { line, column, endLine, endColumn };
}
