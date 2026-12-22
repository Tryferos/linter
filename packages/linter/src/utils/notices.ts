const shown = new Set<string>();

/** Says something once per process, on stderr so tools can still read the linter's output. */
export function notify(message: string): void {
  if (!shown.has(message)) process.stderr.write(`@tstr/linter: ${message}\n`);
  shown.add(message);
}
