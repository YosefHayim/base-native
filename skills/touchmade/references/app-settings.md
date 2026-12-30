# The settings of the whole app

Every component follows them. Set them in `components/ui/app-design.tsx`. The file `design/design.ts` of the package holds the full list of choices, colors and sizes.

## The look

```tsx
import { createDesign } from 'touchmade/design'

const design = createDesign({
  brand: '#0f766e',
  corners: 'round',
  density: 'roomy',
  font: 'Inter',
  shadows: 'none',
  motion: { entrance: 'fade', selection: 'classic', speed: 'quick' },
  light: { background: '#fbf7f0', card: '#ffffff' },
  dark: { background: '#14110d' },
})
```

- `brand`: a color as `#rrggbb`. The other brand colors are made from it, readable in light and dark.
- `corners`: `square`, `soft` (default) or `round`.
- `density`: `compact`, `regular` (default) or `roomy`.
- `font`: the name of a font that the app has loaded, or `{ regular, medium, semibold, bold }` with one name each. Without it, the font of the phone.
- `shadows`: `none`, `soft` (default) or `deep`.
- `motion.entrance`: how things appear. Without it most of them rise. `none` for no entrance.
- `motion.selection`: `liquid` (default) or `classic`.
- `motion.speed`: `calm`, `normal` (default), `quick` or `off`.
- `light`, `dark`: single colors. Change `brand` first, and set only what still differs.

A part of the app with another look gets its own `DesignProvider` inside the first one. It takes over what it doesn't say.

When pages are built ahead of time (Expo Router with static output, Next.js), call `prepareDesign(design)` from `touchmade/design-provider` once, right after `createDesign`.

## Light and dark

`colorMode` on the provider is `system`, `light` or `dark`. For a switch in the app, keep the choice in the app's state and hand it over. `theme-toggle` is the button for it.

## Language and words

Your own sentences are translated the way the app already does it. The few words that a component says by itself go here:

```tsx
import { createLanguage } from 'touchmade/language'

const german = createLanguage({
  locale: 'de-DE',
  weekStartsOn: 'monday',
  words: {
    shared: { close: 'Schließen', search: 'Suchen' },
    weekStrip: { nextWeek: 'Nächste Woche' },
  },
})
```

Hand it over as `language={german}` on the `DesignProvider`. `shared` works for every component. The other groups have the name of a component that you added, and its file lists the words. A word that is missing stays English.

## Vibration

Without this nothing vibrates. Install `expo-haptics`, then hand the function over as `vibrate={vibrate}` on the `DesignProvider`:

```tsx
import * as Haptics from 'expo-haptics'
import type { Feeling } from 'touchmade/vibration'

function vibrate(feeling: Feeling) {
  switch (feeling) {
    case 'tick':
      return Haptics.selectionAsync()

    case 'success':
      return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

    case 'warning':
      return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
  }
}
```
