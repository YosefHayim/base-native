{heroPicture}

Touchmade is an open source component library for teams who build mobile products with React Native and Expo. Its {components} components and screens cover the whole interface, from the first sign-in to the last page of settings, and each one is designed and built with the care you would expect from an in-house design team.

The details that usually wait until the end of a project are already in place, including dark mode, right-to-left layouts and support for screen readers. Your team starts from a finished foundation and can spend its time on the product itself.

[Explore the components](https://touchmade.dev/components) in your browser, or add the first one to your Expo project:

```bash
npx touchmade@latest init
npx touchmade@latest add button
```

## Source code your team owns

Components are added to your project as source code, so you can read, adapt and maintain them like everything else in your codebase. The foundations they share stay in the `touchmade` package, which keeps your repository small and makes updates simple.

## One design system for the entire product

Set your brand color, corners and spacing in a single file. Every component and screen follows it, in light and dark mode, so your product stays consistent as it grows.

{oneDesignPicture}

## What's included

The library covers the everyday building blocks of an app as well as complete screens for onboarding, messaging, checkout and account management.

| Group | Components | Covers |
| --- | --: | --- |
{groupRows}

For the moments that deserve something more expressive, there are interactions such as a [ticket](https://touchmade.dev/components/tear-ticket) that tears and a [receipt](https://touchmade.dev/components/receipt-printer) that prints, along with {illustrations} animated [illustrations](https://touchmade.dev/components/illustrations) for empty screens.

Touchmade is free under the MIT license, for personal and commercial work.

<details>
<summary>The name of every component</summary>

<br>

{names}

</details>

## One library for your whole app

{comparePicture}

- **{parts} components and {screens} whole screens**, from a button to a live chart, a signature field and a checkout. All free.
- **{packages} packages in a new Expo app**, for the whole set, counted in {countedIn} with everything they bring.
- **The code is yours**, as files in your project. They run on iPhone, Android and the web, from left to right and from right to left.

For Expo {expoVersions}. [See Touchmade beside {otherLibraries} other libraries](https://touchmade.dev/compare)

## Start

The `init` command writes your design to `components/ui/app-design.tsx`, inside your source folder. Wrap your app in it once, and every component you add follows it.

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

You'll need Expo {expoVersions}, with React {react} and React Native {reactNative}, for iPhone, Android or the web. There's no Babel plugin to set up, and `react-native-svg` is installed only for the components that draw with it.

Every change is tested in a new app of each of these Expo versions. An old version is supported for as long as those tests pass.

[Getting started](https://touchmade.dev/getting-started) walks you through each step, including updates. If you work with an AI assistant, `npx skills add touchmade/touchmade` teaches it to build with Touchmade, and [llms.txt](https://touchmade.dev/llms.txt) lists every component as plain text.

<details>
<summary>All commands</summary>

<br>

| Command | What it does |
| --- | --- |
| `npx touchmade init` | Saves where your components go, so the others work from any folder of your app |
| `npx touchmade add button` | Copies a component as one file. With `--dry-run` it only says which files would come |
| `npx touchmade add button --diff` | Shows what is different between your file and the new one |
| `npx touchmade search chart` | Finds components by their name and what they are for |
| `npx touchmade view button` | Shows the code before you add it |
| `npx touchmade docs button` | Gives you the page of a component |
| `npx touchmade info` | Shows what your app has, and which files you changed |

To create a new app, pick its components and design on the [design page](https://touchmade.dev/design), which gives you a command like this one:

```bash
npx touchmade@latest create my-app --kit {exampleKit}
```

</details>

<details>
<summary>License</summary>

<br>

Touchmade has the [MIT license](https://github.com/touchmade/touchmade/blob/main/LICENSE). You can use it in paid work and in apps for clients, change it and sell what you make with it. When you pass the code on, the text of the license has to stay with it. There is no warranty.

Some parts come from other open projects, and [their licenses](https://github.com/touchmade/touchmade/tree/main/packages/ui/licenses) are in the repository. The logos of companies belong to those companies, which have their own rules for using them. The [license page](https://touchmade.dev/license) says all of this in plain words.

</details>

<details>
<summary>Help and contributing</summary>

<br>

Something doesn't work, or a component is missing? [Open an issue](https://github.com/touchmade/touchmade/issues) and add the message from your terminal.

To change Touchmade itself you need [Node.js](https://nodejs.org/) 24 and [pnpm](https://pnpm.io/) 10. The components are in `packages/ui` and the website is in `apps/preview`.

```bash
git clone https://github.com/touchmade/touchmade.git
cd touchmade
pnpm install
pnpm --filter preview dev:web
```

The website then runs on http://localhost:8090. Run `pnpm lint`, `pnpm lint:eslint`, `pnpm typecheck` and `pnpm test` before you open a pull request. The text of this page is in `apps/preview/build-steps/readme-text.md`, and `pnpm --filter preview facts` fills in its numbers.

The components lie in `packages/ui/src`, in one folder for each kind, such as `buttons` or `charts`. A component with one file is only that file. A component with more files has its own folder:

```
buttons/
  count-button.tsx
  copy-button/
    copy-button.tsx
    parts.tsx
```

The main file has the name of the component, so you can tell the tabs of your editor apart. The other files leave that name out, and a test refuses `copy-button/copy-button-parts.tsx`. Tests and versions for one platform, such as `parts.web.tsx`, don't count as more files. The name of a file often says what is inside:

| Name | What is inside |
| --- | --- |
| `parts` | What is drawn, and its hooks |
| `words` | Texts |
| `rules` | Decisions without React |
| `places` | Where things go |
| `drawing` | Pictures |

A longer name ends in the same word, such as `toast/pile-places.ts`. A file that says where things go is called `places`, and a test refuses `place`, `position`, `shape`, `layout`, `room`, `edges` and `pose`. Only a hook, or the name of a component, may end in one of these.

</details>

Made by [Yosef Hayim](https://yosefhayim.dev).
