import * as parser from "@typescript-eslint/parser";
import type { TSESTree } from "@typescript-eslint/utils";
import type { JSONSchema4 } from "@typescript-eslint/utils/json-schema";
import type { ReportDescriptor, RuleContext, RuleModule } from "@typescript-eslint/utils/ts-eslint";
import { Linter, type Rule } from "eslint";
import { describe, expect, it } from "vitest";
import type { CaseError, InvalidCase, JsonValue, RuleCases, ValidCase } from "./rule-cases.ts";
import { withStrictNodes } from "./strict-nodes.ts";

const PLACEHOLDER = /\{\{\s*(\w+)\s*\}\}/g;
const UNKNOWN_OPTION = "__unknownOption";
const DEFAULT_FILENAME = "file.ts";

type AnyRule = RuleModule<string, JsonValue[]>;

function placeholders(message: string): string[] {
  return [...new Set([...message.matchAll(PLACEHOLDER)].map(([, name = ""]) => name))].toSorted();
}

function optionKeys(rule: AnyRule): string[] {
  const { schema } = rule.meta;
  const schemas: readonly JSONSchema4[] = Array.isArray(schema) ? schema : [schema];
  const [first] = schemas;
  if (first?.type !== "object" || first.properties === undefined) return [];
  return Object.keys(first.properties).toSorted();
}

function usedOptionKeys(cases: (string | ValidCase<JsonValue[]>)[]): Set<string> {
  return new Set(
    cases.flatMap((testCase) => {
      const [first] = typeof testCase === "string" ? [] : (testCase.options ?? []);
      return first !== null && typeof first === "object" && !Array.isArray(first) ? Object.keys(first) : [];
    }),
  );
}

function isLocated(error: CaseError<string>): boolean {
  return [error.line, error.column, error.endLine, error.endColumn].every((value) => value !== undefined);
}

function isEslintRule(rule: unknown): rule is Rule.RuleModule {
  return typeof rule === "object" && rule !== null && "create" in rule && typeof rule.create === "function";
}

function asEslintRule(rule: unknown): Rule.RuleModule {
  if (!isEslintRule(rule)) throw new TypeError("not a rule module");
  return rule;
}

function reportLocation(descriptor: ReportDescriptor<string>): TSESTree.SourceLocation | null {
  if ("node" in descriptor) return descriptor.node.loc;
  return "start" in descriptor.loc ? descriptor.loc : null;
}

function actualErrors(name: string, rule: AnyRule, testCase: InvalidCase<string, JsonValue[]>): CaseError<string>[] {
  const reported: CaseError<string>[] = [];
  const recordingRule: AnyRule = {
    ...rule,
    create(context) {
      const recordingContext: RuleContext<string, JsonValue[]> = Object.create(context, {
        report: {
          value(descriptor: ReportDescriptor<string>) {
            const loc = reportLocation(descriptor);
            reported.push({
              messageId: descriptor.messageId,
              ...(descriptor.data === undefined ? {} : { data: Object.fromEntries(Object.entries(descriptor.data).map(([key, value]) => [key, String(value)])) }),
              ...(loc === null ? {} : { line: loc.start.line, column: loc.start.column + 1, endLine: loc.end.line, endColumn: loc.end.column + 1 }),
            });
            context.report(descriptor);
          },
        },
      });
      return rule.create(recordingContext);
    },
  };
  const config: Linter.Config = {
    files: ["**/*.*"],
    languageOptions: { parser },
    plugins: { case: { rules: { [name]: asEslintRule(recordingRule) } } },
    rules: { [`case/${name}`]: ["error", ...(testCase.options ?? [])] },
  };
  new Linter().verify(testCase.code, config, testCase.filename ?? DEFAULT_FILENAME);
  return reported;
}

function describeActual(name: string, rule: AnyRule, testCases: InvalidCase<string, JsonValue[]>[]): string {
  return testCases
    .map((testCase) => `${testCase.code}\n  ${JSON.stringify(actualErrors(name, rule, testCase))}`)
    .join("\n");
}

function lintStrictly(name: string, rule: AnyRule, testCase: ValidCase<JsonValue[]>): void {
  const config: Linter.Config = {
    files: ["**/*.*"],
    languageOptions: { parser },
    plugins: { case: { rules: { [name]: asEslintRule(withStrictNodes(rule)) } } },
    rules: { [`case/${name}`]: ["error", ...(testCase.options ?? [])] },
  };
  new Linter().verify(testCase.code, config, testCase.filename ?? DEFAULT_FILENAME);
}

function rejectsUnknownOption(name: string, rule: AnyRule): boolean {
  const config: Linter.Config = {
    plugins: { case: { rules: { [name]: asEslintRule(rule) } } },
    rules: { [`case/${name}`]: ["error", { [UNKNOWN_OPTION]: true }] },
  };
  try {
    new Linter().verify("", config);
    return false;
  } catch {
    return true;
  }
}

function lacksData(error: CaseError<string>, messages: Record<string, string>): boolean {
  const expected = placeholders(messages[error.messageId] ?? "");
  return JSON.stringify(Object.keys(error.data ?? {}).toSorted()) !== JSON.stringify(expected);
}

export function checkCaseCoverage(name: string, rule: AnyRule, cases: RuleCases<string, JsonValue[]>): void {
  const messages = rule.meta.messages;
  const errors = cases.invalid.flatMap((testCase) => testCase.errors);

  describe("case coverage", () => {
    it("reports every message", () => {
      const reported = new Set(errors.map((error) => error.messageId));
      expect(Object.keys(messages).filter((id) => !reported.has(id))).toEqual([]);
    });

    it("gives every error the data its message needs", () => {
      const mismatched = cases.invalid.filter((testCase) => testCase.errors.some((error) => lacksData(error, messages)));
      expect(mismatched, describeActual(name, rule, mismatched)).toEqual([]);
    });

    it("locates at least one error of every message", () => {
      const located = new Set(errors.filter(isLocated).map((error) => error.messageId));
      const unlocated = Object.keys(messages).filter((id) => !located.has(id));
      const examples = unlocated.flatMap((id) => cases.invalid.find((testCase) => testCase.errors.some((error) => error.messageId === id)) ?? []);
      expect(unlocated, describeActual(name, rule, examples)).toEqual([]);
    });

    it("uses every option in a valid and an invalid case", () => {
      const inValid = usedOptionKeys(cases.valid);
      const inInvalid = usedOptionKeys(cases.invalid);
      const missing = optionKeys(rule).flatMap((key) => [
        ...(inValid.has(key) ? [] : [`${key} (valid)`]),
        ...(inInvalid.has(key) ? [] : [`${key} (invalid)`]),
      ]);
      expect(missing).toEqual([]);
    });

    it.each([...cases.valid, ...cases.invalid].map((testCase) => (typeof testCase === "string" ? { code: testCase } : testCase)))(
      "reads only properties its nodes have: $code",
      (testCase) => {
        lintStrictly(name, rule, testCase);
      },
    );

    it("rejects unknown options", () => {
      expect(rejectsUnknownOption(name, rule)).toBe(true);
    });
  });
}
