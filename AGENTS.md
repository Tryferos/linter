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

Then make sure the rule helps rather than annoys:

5. Add the fix to `test/fixes/examples.ts`: code the rule reports, and the code its message asks for. The fixed code must pass `tsc` and every other rule in `tstr()`.
6. Add the ways around it to `test/cheats/cheats.ts`, like a disable comment, an alias or a call through `globalThis`. Add code that looks similar but is fine to `honestCode`.

Utils get their own `<util>.test.ts` next to them. CI mutates the rule and util files each change touches.

## Defaults

A rule is on by default when it catches bugs, its fix always works, and one file is enough to follow it. Anything else, such as taste, folder layout or names that depend on other files, runs only with `style: true`. A new rule is style until `src/presets/bug-rules.ts` lists it.

Nothing turns off silently. When a preset, a config file or a rule can't run, `notify` says so.

Read code with the parser and the scope manager, not with regular expressions.

## Checks

`bun run lint` lints this package with its own `tstr()`. Fix the code or the rule. `lint/this-package.ts` holds the exceptions, each with a reason.

`bun run check:package` installs the packed package next to only oxlint and runs it. `@typescript-eslint/utils` needs ESLint, so import only its types.

`bun run check:rules` compares the README and `docs/configuration.md` with the rules.

Run `bun run corpus` after changing a rule. `bun run corpus ky` runs one project. It lints real projects pinned in `packages/linter/corpus/` with oxlint and ESLint, and fails when the engines disagree or the reports differ from the snapshot. A new report there is a false positive until proven otherwise; update the snapshot with `--update` only when it is right.
