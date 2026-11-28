# base-native

Plain React Native controls you keep in your app. Each control is TypeScript source drawn with `StyleSheet` and `Animated`. React and React Native are the only peers.

[![npm version](https://img.shields.io/npm/v/base-native.svg)](https://www.npmjs.com/package/base-native)
[![license](https://img.shields.io/npm/l/base-native.svg)](https://github.com/YosefHayim/base-native/blob/main/packages/ui/LICENSE)

## Install

```bash
npm install base-native
```

Peer dependencies are `react@19.3.0` and `react-native@0.88.1`. Controls that draw flags, icons, charts, QR codes, and similar artwork use `react-native-svg`, which is installed as a direct dependency.

## Use it

Import a control from its own path:

```tsx
import { Button } from 'base-native/button'

export function SaveButton() {
  return <Button label="Save" onPress={() => {}} />
}
```

`Button` takes `variant` (`primary`, `destructive`, `outline`, `secondary`, `ghost`, or `link`) and `size` (`extraSmall`, `small`, `medium`, `large`, or an icon size). There is no `className` and no `asChild`.

You can also copy the source into your app:

```bash
npx base-native add button
```

That writes `components/ui/button.tsx` and the local files it imports, so you can edit the control instead of wrapping it.

## Package layout

- `packages/ui` is the npm package. Its `src` files ship as TypeScript source.
- One export path per control: `base-native/<name>`. There is no index barrel. See `exports` in `package.json` for the current list.
- Theme values are available from `base-native/theme`.
- `apps/preview` in the repository is the gallery used to develop the package.

This is not a styling runtime. There is no NativeWind, Tailwind, Reanimated, Material theme, SwiftUI layer, or Jetpack Compose layer.

## Gallery and development

```bash
pnpm install
pnpm --filter preview dev:web
```

The gallery runs at http://127.0.0.1:8090. Storybook runs at http://127.0.0.1:6006 after `pnpm storybook`.

Checks and the duplication baseline:

```bash
pnpm lint
pnpm lint:eslint
pnpm typecheck
pnpm test
pnpm check:duplication
```

`check:duplication` writes HTML, JSON, and AI-friendly reports to `reports/duplication/`. It does not set a CI threshold.

## Releases

The package version lives only in `packages/ui/package.json`. An annotated `v*` tag on the default branch must match that version; the publish workflow runs the checks and publishes the package with npm provenance.

## License

[MIT](https://github.com/YosefHayim/base-native/blob/main/packages/ui/LICENSE)
