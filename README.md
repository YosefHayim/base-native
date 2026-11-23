# base-native

Local only. There is no GitHub repo and no npm package yet.

The controls live in `packages/ui`. The gallery lives in `apps/preview`.

```bash
pnpm install
pnpm dev
```

The gallery serves on http://127.0.0.1:8090.

Sidebar groups match the shadcn docs shape: Sections, then Components. On the web, the bordered frame is an iframe of `/preview/button` (and the other preview routes). On a phone, that same frame renders the native control.

The benchmark page times `requestAnimationFrame` gaps on the JavaScript thread of this machine. It does not time the GPU, the UI thread, or a phone.

## Checks

Biome formats. ESLint uses the Expo flat config, plus the React Native StyleSheet rules `no-unused-styles`, `no-inline-styles`, `no-color-literals`, `no-raw-text`, `no-single-element-style-arrays`, and `split-platform-components`. Prettier is not installed. Playwright is not installed.

```bash
pnpm lint
pnpm lint:eslint
pnpm --filter preview exec expo lint
```

## Storybook

On-device Storybook is `@storybook/react-native` with the lite UI, so Reanimated is not installed. The controls addon is not installed, because it needs the community slider and date picker.

```bash
pnpm --filter preview storybook
```

That serves on http://127.0.0.1:8091. The gallery script does not set `STORYBOOK_ENABLED`, so the gallery bundle stays free of Storybook.

## Props

Button: `label`, `variant` (`primary`, `destructive`, `outline`, `secondary`, `ghost`, `link`), `size` (`medium`, `extraSmall`, `small`, `large`, `icon`, `iconExtraSmall`, `iconSmall`, `iconLarge`), `isDisabled`, `onPress`. Skipped from the web button: `className`, `asChild`, and the rest of the HTML button attributes.

Text field: `label`, `typedText`, `placeholder`, `onType`, `fieldKind` (`text`, `email`, `password`, `number`, `telephone`, `url`), `isDisabled`, `isInvalid`. The web input also accepts every input attribute. A file input is not in React Native.

Switch: `isOn`, `onToggle`, `isDisabled`, `size` (`medium`, `small`).

Dialog: `isOpen`, `onOpenChange`, `title`, `message`, `showCloseButton`, `closeLabel`, `children`. One modal. Not a set of portal parts.

The rest of the shadcn catalogue is not built yet.
