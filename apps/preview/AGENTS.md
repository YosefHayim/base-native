# The website and Storybook

## Where things go

- `src/app` holds addresses only. The pages themselves are in folders beside it, such as `src/pricing`.
- The main folders and files of `src` are listed in `src/docs/checks/main-folders.test.ts`, and a test refuses any other.
- Words that people read are in JSON: `src/copy/<page>.json`, or a `words.json` beside the page.
- `build-steps/` runs in a build, `built-site-tests/` tests the finished website, `scripts/` is run by hand.
- The components are in `packages/ui`. Import one as `touchmade/slider`, without its folder, and a part of one as `touchmade/parts/slider-parts`. Only what the package doesn't publish comes from `touchmade-source/<group>/…`. A fault you see here is repaired there, not covered up on the page.

## The page of a component

One line in `src/docs/catalogue/component-groups.ts` puts a component in the menu. It needs these files, in the same group folder as in the kit:

| File                                                     | What it is                                                     |
| -------------------------------------------------------- | -------------------------------------------------------------- |
| `src/copy/slider.json`                                   | Every word of the page, its code sample and the table of props |
| `src/examples/sliders/slider-showcase.tsx`               | The one to play with at the top                                |
| `src/examples/sliders/slider-examples.tsx`               | The other examples                                             |
| `src/docs/playgrounds/sliders/slider.tsx`                | Its settings to try                                            |
| `src/docs/card-pictures/sliders/slider-card-picture.tsx` | Its small picture in the list                                  |
| `src/stories/sliders/slider.stories.tsx`                 | What a person does with it, as tests                           |

Three more places are changed by hand:

- its small drawing in a list of `src/docs/signs/`,
- the numbers in `needsLine` of `src/copy/getting-started.json`,
- the lists in `src/docs/checks/dragged-controls.test.tsx`, for a control that people drag.

Then `pnpm --filter preview facts` writes the page and the lists. It names a file that is missing, and the unit tests name the rest. A page without the line `Written by` at its top is written by hand and stays as it is. The page of a whole screen, `<name>-screen`, is always one of these.

A prop that you add, remove or make required changes its row under `api` too. `isRequired` and `defaultValue` are facts, `notes` is only text, and `src/docs/checks/tables-of-props.test.ts` names a row that says something else than the code.

## Checks

- Look at a change in the browser: light and dark, 390 and 1440 wide, and right to left when the layout changes.
- `pnpm test` doesn't open the finished website. After a change to pages, addresses, `build-steps/` or how a page loads, run `pnpm --filter preview test:built-site`. It builds the whole site first. After a change to how the website moves, run `pnpm --filter preview test:movement`: GitHub never does.
- The desktop window of a whole screen is as tall as the number in `screen-heights.json`. After a screen was added or changed, run `pnpm --filter preview screen-heights` and commit what it writes.
- A story that waits a fixed time fails on a slow computer. Wait for what a person would see, with `waitFor` or `src/stories/steps/wait.ts`.
- Dates and time zones in a test are set by the test. Others run it in another country and another year.

## Traps

- Every page is built before anybody visits. The first drawing in the browser has to be the same: no clock, no random number, no window size. Nothing may jump when the rest arrives.
- A page loads only what it shows. Never import `catalogue-card-pictures.ts` or `catalogue-playgrounds.ts` in a page: they hold every component.
- A price is written once: ours in `src/legal/facts.ts`, where texts name it as `{launchPrice}`, and those of other libraries in `src/compare/library-prices.json`. `once` is the normal price on their own page, and `offer` is what it asked for less that day. Read one again? Read them all, and change `checkedOn`.
- Never write how many paid apps or components there are, or which one comes next.
