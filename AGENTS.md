# Working on Touchmade

`packages/ui` is the npm package `touchmade`. `apps/website` is the website touchmade.dev and Storybook. Each has its own `AGENTS.md`: read it before you change something there. `skills/touchmade` is the skill for people who build apps with the package, not for work on this repository.

## Commands

- Node.js 24 and pnpm, as `package.json` says. No npm or Yarn for the workspace.
- `pnpm --filter website dev:web` opens the website at http://localhost:8090, `pnpm storybook` the stories at http://127.0.0.1:6006.
- There is no `pnpm check`. The full gate on your computer is these, and the tests need a browser first:

```sh
pnpm lint
pnpm lint:eslint
pnpm typecheck
pnpm --filter website exec playwright install --only-shell chromium
pnpm test
```

- While you work, run one file:

```sh
pnpm --filter touchmade exec vitest run src/sliders/slider/slider.test.ts
pnpm --filter website exec vitest run --project=unit src/docs/catalogue
pnpm --filter website exec vitest run --project=storybook src/stories/sliders/slider.stories.tsx
```

- A test that runs out of time in a full run on a busy computer: run it alone before you look for a fault.
- The commit hook only checks the format, the code rules of the changed files and that no file is in a wrong folder, so run the gate before you push. GitHub also builds the website, tests it, and puts every component into a new Expo app.

## Written files

Run both after you add or remove a component, or change its imports, files or page. Commit what they write. The words of a component have a command of their own, in `packages/ui/AGENTS.md`.

```sh
pnpm --filter website facts      # lists, pages, facts and the README
pnpm --filter touchmade exports  # what an app can import, in packages/ui/package.json
```

- Never edit a written file: what `git status` shows after these commands, and what says so in its first line. In `exports` of `packages/ui/package.json` you write only the line of a new component, and the command writes the rest. `README.md` is a link to `packages/ui/README.md`, and that is written from `apps/website/build-steps/readme-text.md`.
- A merge conflict in a written file: take either side and run the commands again.

## Code

- A junior developer understands every line on the first read. Clear beats short and clever.
- One job for each function, at most 3 parameters, early returns. Names in plain words, and booleans read as questions: `isVertical`.
- Named functions, also for callbacks. No ternaries, regular expressions, bit operators or index loops. No `any`, and no `as` to silence the compiler.
- `==`, not `===`, unless `null` and `undefined` mean different things there.
- A comment says why, never what.
- ESLint refuses many of these rules, and a file over 250 lines. Older files break some of them: they are listed in `eslint-suppressions.json`. New code follows the rules, but don't clean up what your task doesn't touch.
- Never add to that list to get past a rule. ESLint counts, per file and rule, so a listed long file can still grow: don't make it longer.
- The list changes in two cases, each with its command:

```sh
pnpm lint:eslint --prune-suppressions  # you fixed or deleted something that is listed
pnpm lint:eslint:moved                 # you moved files with git mv
```

- Every script is TypeScript, which Node runs as it is. Only the command in `packages/ui/command` is compiled, when the package is packed, because Node refuses TypeScript inside `node_modules`.

## Tests

- A test names a rule that a person would notice: `a carousel can lose slides`. It checks the result, not which function was called.
- For a bug, write the test first and see it fail.
- Never weaken a test, a limit or a list of exceptions to get past it. If a rule is wrong, say so in the pull request.

## Never

- Never publish to npm, push a `v*` tag, or change the version in `packages/ui/package.json`. Only the owner releases.
- Never push to `main`. A merge puts the website online within minutes, so what isn't finished stays out.
- No code from paid Touchmade apps or components, no plans and no personal data. This repository is public.
- No code that keeps old names or old ways alive. Change every place that uses them, and say in `packages/ui/CHANGELOG.md` what people have to do. The one exception is there already: the command still serves apps from version 4.
- Don't rename a component, its page or its import. People have them in their apps.
- Files move in a pull request of their own, not beside a repair.

## Pull requests

- One issue and one branch for each task. The title says what is different now: `fix(kit): charts draw losses`.
- Show pictures from before and after when something looks different.
