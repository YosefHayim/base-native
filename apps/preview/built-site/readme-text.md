# Touchmade

Touchmade is a library of {components} components for React Native and Expo, and {screens} of them are whole app screens.

<p><a href="https://touchmade.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://github.com/touchmade/touchmade/raw/main/.github/readme/components-dark.png">
    <img alt="Components of Touchmade side by side: a checkout screen, a row of drawn people, a chart of orders, a star rating, a switch and a video call" src="https://github.com/touchmade/touchmade/raw/main/.github/readme/components-light.png">
  </picture>
</a></p>

```bash
npx touchmade@latest init
npx touchmade@latest add button
```

The first command finds the folder of your code and writes your app's design to `components/ui/app-design.tsx`. The second one writes one file, `components/ui/button.tsx`, and that file is yours to change. What it imports comes from the npm package `touchmade`, which the command installs. You can [try every component](https://touchmade.dev/components) in the browser first.

## What is in it

| Group | Components | For |
| --- | --: | --- |
{groupRows}

Next to the usual parts there is a [ticket](https://touchmade.dev/components/tear-ticket) that tears, a [tape measure](https://touchmade.dev/components/tape-measure) you pull, a [receipt](https://touchmade.dev/components/receipt-printer) that prints and a [globe](https://touchmade.dev/components/dot-globe) you can turn. There are also {illustrations} moving [illustrations](https://touchmade.dev/components/illustrations) for screens that have nothing to show yet.

All of them follow one design. You choose the color, the corners and the spacing once, and every component has a light and a dark look. They also work in languages that are read from right to left.

<details>
<summary>The name of every component</summary>

<br>

{names}

</details>

## Start

### In an app you already have

Run these next to the `package.json` of your app. `init` finds the folder of your code, which is `src` in a new Expo app, and saves it. You can name several components in one command.

```bash
npx touchmade@latest init
npx touchmade@latest add button card
```

Each command installs what its components need: the `touchmade` package, and `react-native-svg` only when a component draws with it. `--no-install` skips that. Then use the components like any other file of yours. The design belongs around the whole app.

```tsx
import { AppDesign } from './components/ui/app-design'
import { Button } from './components/ui/button'

export function App() {
  return (
    <AppDesign>
      <Button label="Save changes" />
    </AppDesign>
  )
}
```

The shared parts are updated through npm, with `npm install touchmade@latest`. A copied file is yours: the same `add` command keeps it when it differs from the new one, `--diff` shows you the lines, and `--overwrite` takes the new file. If your app has its own copy of a button, other components you add use that copy. [Getting started](https://touchmade.dev/getting-started) goes through every step.

An app from version 4, with components in folders, keeps working and keeps getting whole folders. To change over, save your own changes, delete the folder and add the components again. The [list of changes](https://github.com/touchmade/touchmade/blob/main/packages/ui/CHANGELOG.md) says what to do when you come from version 3.

### All commands

They have the names you may know from shadcn/ui.

| Command | What it does |
| --- | --- |
| `npx touchmade init` | Saves where your components go, so the others work from any folder of your app |
| `npx touchmade add button` | Copies a component as one file. With `--dry-run` it only says which files would come |
| `npx touchmade add button --diff` | Shows what is different between your file and the new one |
| `npx touchmade search chart` | Finds components by their name and what they are for |
| `npx touchmade view button` | Shows the code before you add it |
| `npx touchmade docs button` | Gives you the page of a component |
| `npx touchmade info` | Shows what your app has, and which files you changed |

### With a new app

Pick components, screens and a design on the [design page](https://touchmade.dev/design). It gives you one command that makes the whole Expo app. This one makes an app with a welcome screen, a dashboard and settings:

```bash
npx touchmade@latest create my-app --kit {exampleKit}
```

### With an AI assistant

`npx skills add touchmade/touchmade` teaches Claude Code, Cursor, Codex and others to build with Touchmade.

Give it [touchmade.dev/llms.txt](https://touchmade.dev/llms.txt), the list of all components as plain text. There are [prompts that were tried](https://touchmade.dev/with-ai) too.

## What it needs

- Expo 58 or 59, with React {react} and React Native {reactNative}.
- iPhone, Android or the web.
- The `touchmade` package, for the parts that components share.
- `react-native-svg` only for components that draw with it. {standalone} of the {components} work without it.

There is no Babel plugin and nothing to set up. The components use the `StyleSheet` and `Animated` of React Native.

## License

Touchmade has the [MIT license](https://github.com/touchmade/touchmade/blob/main/LICENSE). You can use it in paid work and in apps for clients, change it and sell what you make with it. When you pass the code on, the text of the license has to stay with it. There is no warranty.

Some parts come from other open projects, and [their licenses](https://github.com/touchmade/touchmade/tree/main/packages/ui/licenses) are in the repository. The logos of companies belong to those companies, which have their own rules for using them. The [license page](https://touchmade.dev/license) says all of this in plain words.

## Help and contributing

Something doesn't work, or a component is missing? [Open an issue](https://github.com/touchmade/touchmade/issues) and add the message from your terminal.

To change Touchmade itself you need [Node.js](https://nodejs.org/) 24 and [pnpm](https://pnpm.io/) 10. The components are in `packages/ui` and the website is in `apps/preview`.

```bash
git clone https://github.com/touchmade/touchmade.git
cd touchmade
pnpm install
pnpm --filter preview dev:web
```

The website then runs on http://localhost:8090. Run `pnpm lint`, `pnpm lint:eslint`, `pnpm typecheck` and `pnpm test` before you open a pull request. The text of this page is in `apps/preview/built-site/readme-text.md`, and `pnpm --filter preview facts` fills in its numbers.

## How many components other libraries have

Touchmade has more components than each of the {otherLibraries} other libraries for React Native that were counted on {countedOn}. There are more libraries than these, and they were not counted.

<details>
<summary>The numbers and how they were counted</summary>

<br>

One page in the documentation counts as one component, for Touchmade too. Some libraries give the parts of a component their own pages, such as the title of a card, and those count as well.

| Library | Components | Counted in |
| --- | --: | --- |
{libraryRows}

</details>

Made by [Yosef Hayim](https://yosefhayim.dev).
