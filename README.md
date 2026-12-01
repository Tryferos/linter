# tstr linter

Opinionated lint rules, presets, and setup CLI for TypeScript codebases, for both oxlint and ESLint.

| Package | Description |
| ------- | ----------- |
| [`@tstr/linter`](packages/linter) | Custom rules, usable as an oxlint JS plugin or ESLint plugin |
| [`@tstr/cli`](packages/cli) | Interactive setup (unreleased) |

## Development

```sh
bun install
bun run check   # TS 7 typecheck, rule completeness, tests
bun test        # same tests under Bun
bun run build
```

Each rule lives in `packages/linter/src/rules/<rule>/` as `<rule>.ts`, `<rule>.test.ts` (cases run through both oxlint's and ESLint's RuleTester), and `<rule>.md`.

## Releasing

Uses [changesets](https://github.com/changesets/changesets). Run `bunx changeset` with each user-facing change. On `main`, the release workflow opens a "Version Packages" PR; merging it publishes to npm.
