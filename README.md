# tstr linter

Opinionated lint rules and presets for TypeScript, React and Tailwind codebases. One plugin runs in both **oxlint** (as a JS plugin) and **ESLint**.

| Package | Description |
| ------- | ----------- |
| [`@tstr/linter`](packages/linter) | Rules, presets and the `tstr()` config, for oxlint and ESLint |
| [`@tstr/cli`](packages/cli) | Interactive setup (unreleased) |

## Quick start

```sh
bun add -d @tstr/linter oxlint
```

```ts
// oxlint.config.ts
import { defineConfig } from "oxlint";
import { tstr } from "@tstr/linter/oxlint";

export default defineConfig(tstr());
```

`tstr()` reads `package.json`, `tsconfig.json` and `components.json`, then turns on every preset the project can run, such as React rules with `react` and design-system rules with `tailwindcss`. Pass `false` to turn a preset off, or options to configure it. For ESLint, use `export default await tstr()` from `@tstr/linter/eslint`.

The [package README](packages/linter/README.md) covers the presets, options, layout, vendored code and every rule.

## Development

```sh
bun install
bun run check          # TS 7 typecheck, rule completeness, tests
bun test               # same tests under Bun
bun run build
bun run mutate [files] # Stryker mutation testing on rules and utils
```

Each rule lives in `packages/linter/src/rules/<rule>/` as `<rule>.ts`, `<rule>.test.ts` (cases run through both oxlint's and ESLint's RuleTester), and `<rule>.md`. Presets live in `packages/linter/src/presets/`, with one wrapper per linter in `presets/linters/{oxlint,eslint}/`. Example projects for `tstr()` are in `packages/linter/fixtures/projects/`.

Commits follow [AGENTS.md](AGENTS.md).

## Releasing

Uses [changesets](https://github.com/changesets/changesets). Run `bunx changeset` with each user-facing change. On `main`, the release workflow opens a "Version Packages" PR; merging it publishes to npm.
