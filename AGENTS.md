# Agents

## Commits

Commit on `main` as `<type>: <Imperative summary>`, one concern per commit, never "and" in the message. Types: `feat`, `fix`, `refactor` (no behaviour change), `deps`, `chore` (docs, config, tooling). If you need to use "and" for the commit summary, split it between more commits.
- No comments unless necessary. Make the code clearer instead.

## Rule tests

A rule is tested when every case-coverage check passes and no mutant survives. Loop until both hold:

1. Write cases in `<rule>.test.ts` with `runRuleCases`. It runs them on oxlint and ESLint, then checks the cases themselves:
   - every message is reported, with exactly the `data` its placeholders need;
   - at least one error of every message has a location, written with `at(line, column, endLine, endColumn)`;
   - every option is set in a valid and an invalid case, and unknown options are rejected;
   - the rule reads only properties its AST nodes have.
   A failing check prints the actual errors, ready to paste.
2. Run `bun run mutate <rule>` (or a util path like `src/utils/layers.ts`, or `--since <base>`). It lists each surviving mutant.
3. Kill each survivor with a case that pins the behaviour. When no input can tell the mutant apart, the code has a redundant branch: simplify it.
4. A `// Stryker disable next-line <Mutator>: <reason>` is the last resort, only for a quirk no test can reach (like Windows-only paths). Keep it super rare.

Utils get their own `<util>.test.ts` next to them. CI mutates the rule and util files each change touches.

Run `bun run corpus` after changing a rule. It lints real projects pinned in `packages/linter/corpus/` with oxlint and ESLint, and fails when the engines disagree or the reports differ from the snapshot. A new report there is a false positive until proven otherwise; update the snapshot with `--update` only when it is right.
