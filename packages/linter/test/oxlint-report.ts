export interface Diagnostic {
  /** Missing for reports without a rule, like an unused directive. */
  code?: string;
  filename: string;
  message: string;
  labels: { span: { line: number; column: number } }[];
}

export interface OxlintReport {
  number_of_rules: number;
  diagnostics: Diagnostic[];
}

function isReport(value: unknown): value is OxlintReport {
  return typeof value === "object" && value !== null && "diagnostics" in value && Array.isArray(value.diagnostics);
}

/** What `oxlint --format json` printed. A config it can't load is printed as text instead. */
export function parseOxlintReport({ stdout, stderr }: { stdout: string; stderr: string }): OxlintReport {
  if (!stdout.startsWith("{")) throw new Error(`oxlint failed:\n${stdout}${stderr}`);
  const report: unknown = JSON.parse(stdout);
  if (!isReport(report)) throw new TypeError(`Not an oxlint report:\n${stdout}`);
  return report;
}
