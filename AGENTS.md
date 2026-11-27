# AGENTS.md

## Layout

`packages/ui` is the npm package. `apps/preview` is the gallery. One export path per control. No index barrel.

## Git

The default branch is `main`. `feat/gallery` remains as the previous default. Never push directly to `main` or `feat/gallery`.

Each task starts with a GitHub issue, then a branch in its own worktree under `.worktrees`, with its own `pnpm install`. The PR body starts with `Fixes #n`. Sign off from that worktree, then squash-merge. Keep the branch. Remove the worktree.

## Commands

```bash
pnpm install
pnpm --filter preview dev:web
```

The gallery is http://127.0.0.1:8090. The web host flag is `localhost`.

```bash
pnpm storybook
```

Storybook is http://127.0.0.1:6006. Leave Storybook running. Leave port 8081 alone.

A gallery started with `CI=1` does not reload.

## Check

Building agents run no checks. After the last merge, in a fresh worktree of `origin/main`:

```bash
pnpm lint
pnpm lint:eslint
pnpm typecheck
pnpm test
```

There is no root `pnpm check`.

## This repo

Personal style rules stay in `~/.claude/rules`. This file does not copy them.

A StyleSheet object is named `looks`. A control file is ordered: imports, types, components, the StyleSheet, helpers, then static data. Visible words live in the preview copy JSON.

Color picker, gradient picker, image picker, pie chart, QR code, and radar chart keep their rules in the component file. A test file keeps the source file's name and adds `.test` before the extension.

Add a library only when the task names it.

The package version lives only in `packages/ui/package.json`. A release is an annotated tag `v*` on the default branch, and the number matches that version. The publish workflow ships it. Never publish by hand, push a tag, change visibility, or enable GitHub Pages.
