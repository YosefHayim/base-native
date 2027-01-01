# The components

`npx touchmade add slider` copies one file, `slider.tsx`, into somebody's app. Everything that file imports stays in the package and is updated through npm.

## Where things go

- One folder for each component, and no file in it repeats the folder's name: `src/sliders/slider/parts.tsx`, not `slider-parts.tsx`. Only the main file and its test have that name. A component with one code file has no folder.
- `slider/slider.tsx` is the file that people get: colors, sizes, texts and the order of the parts. Keep it short and easy to change.
- `slider/parts.tsx` holds how it works: touch, keyboard, movement and what a screen reader says. Shared state, such as a context, is made here too, never in the copied file.
- Calculations are plain functions in a file named after what is inside, such as `slider/values.ts`, with `slider.test.ts` beside them. A file that says where things go is called `places`, or ends in `-places`.
- Before you write a helper, look in `src/hooks`, `src/device`, `src/motion` and `src/design`.
- The package and an app know `slider/parts.tsx` as `slider-parts`, the folder and the name. No two files in `src` may give the same one, because the command finds a file by it.
- Rules that hold for every component are tests in `tests/`. The command is in `command/`, with its tests.
- The main folders of `src` are listed in `tests/folders.test.ts`, and a test refuses any other.

## A new component

1. Write its files in the group that fits, and look at one close to it first, such as `src/sliders/tape-measure/`.
2. Add its line to `exports` in `package.json`. The lines under `./parts/` are written by a command.
3. Add its name at the end of `command/kit-choices.ts`. Never move a line there: codes that people saved count the places.
4. Name it in `CHANGELOG.md`. Below the lines of `## Unreleased`, the tests want a line that starts with `1 new components, `, then `### New components`, then `- For choosing: temperature slider`. Raise the number in `description` of `package.json` too.
5. Make its page: the steps are in `apps/website/AGENTS.md`. Then run the two commands under "Written files" in the `AGENTS.md` at the root.

A change that people notice, without a new component, is a line under `## Unreleased` too.

## Every component

- Runs in Expo Go: it imports only `react`, `react-native`, `react-native-svg` and its own files. What needs another package, such as a camera or a video player, comes in from the app as a prop.
- Colors, corners and text sizes come from the design: `createStyles(design)`, then `useStyles(createStyles)`, then `prepareStyles(createStyles)` at the end. Without the last line, pages that are built ahead have no colors.
- Asks only for what the app decides. What it can work out, it does itself: ids of elements (`useId`, not the ids of the app's data), positions, totals, first and last, sizes it can measure, state the app doesn't pass. A prop for one of these is optional, has a real reason, and isn't in the samples. Never leave out what only a person knows, such as the words for a screen reader when nothing visible says them.
- The value of the app always wins. `useOwnValue` keeps a value only when the app passes none, and `null` is a value.
- Every word it shows or says by itself is in a file such as `tape-measure/words.ts`, so an app can translate it. After a new or changed word: `pnpm --filter website test english-words -u`.
- Works with a finger, a mouse, the keyboard and a screen reader, right to left, with large text, in the dark, and with less motion. Buttons stay reachable when a text is very long.
- A drag also has another way, such as arrow keys, and scrolling the page over a control never changes its value.

## Traps

- A browser forgives what a phone doesn't, so passing tests don't prove a phone. A newer JavaScript function that Hermes lacks, or a movement by `'50%'` of a size with the native driver, closes the app, and the checks don't see every case. Say in the pull request whether you saw it on a phone or a simulator.
- Pages are built before anybody visits. A clock, a date or a window size in the first drawing is wrong there: wait with `useIsInBuiltPage`.
- A `.web.tsx` file replaces the one beside it, so both need the same names and props. Change both.
- Expo 55 to 58 bring an older `react-native-web` than the website uses. Something that works on the website can fail there, so `tests/expo-58-web.test.ts` has to pass too.
- Expo 55 to 57 have React 19.2 and older types of React Native. The website never shows what is missing there. GitHub puts every component into a new app of each version, and names the one that breaks. A name that only their types lack goes into `src/device/older-react-native.d.ts`.
