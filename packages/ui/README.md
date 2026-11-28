# base-native

Styled [React Native](https://reactnative.dev/) controls you keep in your app. One file per control, written with `StyleSheet` and `Animated`.

Docs: https://yosefhayim.github.io/base-native

## Why

I could not find a React Native kit whose peers were **only [React](https://react.dev/) and React Native**. The ones I found were a Material theme, Tailwind classes, or a style compiler.

base-native is the plain version of that kit. Each control is source you can read. The parts, variants, and sizes follow the [shadcn/ui](https://ui.shadcn.com) set, drawn with [`StyleSheet`](https://reactnative.dev/docs/stylesheet) and [`Animated`](https://reactnative.dev/docs/animated).

Flags, icons, charts, and QR codes are paths, so those files use [react-native-svg](https://github.com/software-mansion/react-native-svg). Button, text field, switch, and dialog do not.

## Quick start

Needs [Node.js](https://nodejs.org/), [React](https://react.dev/) 19.3.0, and [React Native](https://reactnative.dev/) 0.88.1.

```bash
npm install base-native
npx base-native add button
```

`npx base-native button` works too. That writes the control, and the files it imports, into `components/ui/`. Running it again keeps files you already have; pass `--force` to replace them. There is no config file. To change a variant or a size, edit the copied file's `looks` StyleSheet and its `variant` or `size` union.

## Usage

Import a control:

```tsx
import { Button } from 'base-native/button'

function SaveButton() {
  return <Button label="Save" />
}
```

That draws a primary button. `variant` is `primary`, `destructive`, `outline`, `secondary`, `ghost`, or `link`. `size` is `medium`, `extraSmall`, `small`, `large`, or an icon size.

A text field takes `label`, `typedText`, `placeholder`, and `onType`. A switch takes `isOn` and `onToggle`. A dialog takes `isOpen`, `onOpenChange`, `title`, and `message`. There is no `className` and no `asChild`.

## How it works

`packages/ui` holds the controls. Each one is imported as `base-native/<name>`. `apps/preview` is the gallery.

On the web, the frame on a component page is an iframe of that control's preview route. On a phone, the same frame renders the native control.

A control is a `View`, `Text`, `Pressable`, or `Modal`. Motion is `Animated`. There is no NativeWind, no Reanimated, no Material theme, and no SwiftUI or Jetpack Compose layer.

## Status and scope

Active. Version 1.0.0 is the first npm release.

It does not style with Tailwind, and it does not wrap platform controls from SwiftUI or Jetpack Compose.

## Development

```bash
pnpm lint
pnpm lint:eslint
pnpm typecheck
pnpm test
pnpm storybook
```

Storybook serves on http://127.0.0.1:6006. The gallery command does not load it, so the gallery bundle stays free of Storybook. Component behavior is covered twice: Storybook `play` assertions and Vitest tests with React Native Testing Library.

The gallery needs [pnpm](https://pnpm.io/) 10.

```bash
git clone https://github.com/YosefHayim/base-native.git
cd base-native
pnpm install
pnpm --filter preview dev:web
```

Open http://127.0.0.1:8090. You get the component list, and a page for each control.

## License

[MIT](LICENSE)
