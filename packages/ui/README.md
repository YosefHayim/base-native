# base-native

Plain React Native controls you keep in your app. Each control is TypeScript source drawn with `StyleSheet` and `Animated`. React and React Native are the only peers.

[![npm version](https://img.shields.io/npm/v/base-native.svg)](https://www.npmjs.com/package/base-native)
[![license](https://img.shields.io/npm/l/base-native.svg)](https://github.com/YosefHayim/base-native/blob/main/packages/ui/LICENSE)

## Why

I could not find a React Native kit whose peers were **only [React](https://react.dev/) and React Native**. The ones I found were a Material theme, Tailwind classes, or a style compiler.

base-native is the plain version of that kit. Each control is source you can read. The parts, variants, and sizes follow the [shadcn/ui](https://ui.shadcn.com) set, drawn with [`StyleSheet`](https://reactnative.dev/docs/stylesheet) and [`Animated`](https://reactnative.dev/docs/animated).

Flags, icons, charts, and QR codes are paths, so those files use [react-native-svg](https://github.com/software-mansion/react-native-svg). Button, text field, switch, and dialog do not.

## Quick start

Needs [Node.js](https://nodejs.org/), React 19.3.1, and React Native 0.89.1. Install from [npm](https://www.npmjs.com/package/base-native) and copy your first control:

```bash
npm install base-native
npx base-native add button
```

That writes `components/ui/button.tsx` and the local files it imports. Import the control:

```tsx
import { Button } from 'base-native/button'

export function SaveButton() {
  return <Button label="Save" onPress={() => {}} />
}
```

You get a primary button. Browse every control in the [gallery](https://yosefhayim.github.io/base-native), where each page has a playground, or try your brand on the [theme page](https://yosefhayim.github.io/base-native/theme).

## Usage

### Add a control

Run `npx base-native add <name>` from your app root. Every published name is listed below. Each command copies that file and its local imports into `components/ui/`, so you can edit the control instead of wrapping it. A file you changed, or copied from an older version, stays as it is, and the command lists it. Add `--replace` to take the new version of those too.

### Use a control

Import a control from its own path:

```tsx
import { Button } from 'base-native/button'

export function SaveButton() {
  return <Button label="Save" onPress={() => {}} />
}
```

`Button` takes `variant` (`primary`, `destructive`, `outline`, `secondary`, `ghost`, or `link`) and `size` (`xs`, `sm`, `md`, `lg`, or an icon size).

Every control uses the same names:

- `value`, `defaultValue` and `onValueChange` for what is chosen. A text field has `onChangeText`, and a switch has `checked` and `onCheckedChange`.
- `open`, `defaultOpen` and `onOpenChange` for what opens.
- `variant` for how it is colored, `layout` for how it is arranged, `size` for how big it is.
- `label`, `title` and `description` for its words. `disabled` and `invalid` for its state.
- `style` for the outside of the control.

There is no `className` and no `asChild`. Coming from version 2? See [what each setting is called now](https://github.com/YosefHayim/base-native/blob/main/UPGRADING.md).

### Set your theme

Wrap your app once. Every control follows, on the web, iPhone and Android:

```tsx
import { createTheme } from 'base-native/theme'
import { ThemeProvider } from 'base-native/theme-provider'

const theme = createTheme({
  brand: '#2563eb',
  corners: 'round',
  density: 'roomy',
})

export function App() {
  return (
    <ThemeProvider theme={theme} colorMode="system">
      <Home />
    </ThemeProvider>
  )
}
```

- `brand` is one color, written as `#rrggbb`. Words on it and in it stay readable, in light and dark.
- `corners` is `square`, `soft` or `round`. `density` is `compact`, `regular` or `roomy`.
- `colorMode` is `system`, `light` or `dark`. `system` follows the phone or browser. An Expo app stays light unless its `app.json` says `"userInterfaceStyle": "automatic"`.
- `light` and `dark` take single values, such as `{ card: '#fafafa' }`.

Give `ThemeProvider` another theme and the open screen changes at once. On the web, the provider also adds the colors to the page, so use it there even with the default theme.

Put a second `ThemeProvider` around one part of a screen to give only that part another look, such as a partner's brand.

If your web pages are built ahead of time (Expo static export or Next.js), also call `prepareTheme(theme)` from `base-native/theme-provider`, once, right after `createTheme`. The first page then arrives with your corners and sizes.

### Available controls

| Name                              | Install                                               | Name                                   | Install                                                    | Name                             | Install                                              |
| --------------------------------- | ----------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------- | -------------------------------- | ---------------------------------------------------- |
| `button`                          | `npx base-native add button`                          | `text-field`                           | `npx base-native add text-field`                           | `switch`                         | `npx base-native add switch`                         |
| `dialog`                          | `npx base-native add dialog`                          | `alert`                                | `npx base-native add alert`                                | `avatar`                         | `npx base-native add avatar`                         |
| `badge`                           | `npx base-native add badge`                           | `card`                                 | `npx base-native add card`                                 | `checkbox`                       | `npx base-native add checkbox`                       |
| `separator`                       | `npx base-native add separator`                       | `skeleton`                             | `npx base-native add skeleton`                             | `breadcrumb`                     | `npx base-native add breadcrumb`                     |
| `tabs`                            | `npx base-native add tabs`                            | `spinner`                              | `npx base-native add spinner`                              | `empty`                          | `npx base-native add empty`                          |
| `progress`                        | `npx base-native add progress`                        | `kbd`                                  | `npx base-native add kbd`                                  | `label`                          | `npx base-native add label`                          |
| `table`                           | `npx base-native add table`                           | `textarea`                             | `npx base-native add textarea`                             | `accordion`                      | `npx base-native add accordion`                      |
| `radio-group`                     | `npx base-native add radio-group`                     | `collapsible`                          | `npx base-native add collapsible`                          | `aspect-ratio`                   | `npx base-native add aspect-ratio`                   |
| `sheet`                           | `npx base-native add sheet`                           | `pagination`                           | `npx base-native add pagination`                           | `toggle`                         | `npx base-native add toggle`                         |
| `drawer`                          | `npx base-native add drawer`                          | `alert-dialog`                         | `npx base-native add alert-dialog`                         | `popover`                        | `npx base-native add popover`                        |
| `slider`                          | `npx base-native add slider`                          | `tooltip`                              | `npx base-native add tooltip`                              | `hover-card`                     | `npx base-native add hover-card`                     |
| `native-select`                   | `npx base-native add native-select`                   | `dropdown-menu`                        | `npx base-native add dropdown-menu`                        | `select`                         | `npx base-native add select`                         |
| `item`                            | `npx base-native add item`                            | `context-menu`                         | `npx base-native add context-menu`                         | `button-group`                   | `npx base-native add button-group`                   |
| `input-otp`                       | `npx base-native add input-otp`                       | `scroll-area`                          | `npx base-native add scroll-area`                          | `field`                          | `npx base-native add field`                          |
| `file-icon`                       | `npx base-native add file-icon`                       | `flag`                                 | `npx base-native add flag`                                 | `input-group`                    | `npx base-native add input-group`                    |
| `calendar`                        | `npx base-native add calendar`                        | `chart`                                | `npx base-native add chart`                                | `carousel`                       | `npx base-native add carousel`                       |
| `navigation-menu`                 | `npx base-native add navigation-menu`                 | `command`                              | `npx base-native add command`                              | `menubar`                        | `npx base-native add menubar`                        |
| `direction`                       | `npx base-native add direction`                       | `combobox`                             | `npx base-native add combobox`                             | `sidebar`                        | `npx base-native add sidebar`                        |
| `attachment`                      | `npx base-native add attachment`                      | `bubble`                               | `npx base-native add bubble`                               | `code-block`                     | `npx base-native add code-block`                     |
| `marker`                          | `npx base-native add marker`                          | `message`                              | `npx base-native add message`                              | `questionnaire`                  | `npx base-native add questionnaire`                  |
| `message-scroller`                | `npx base-native add message-scroller`                | `form`                                 | `npx base-native add form`                                 | `sonner`                         | `npx base-native add sonner`                         |
| `trace`                           | `npx base-native add trace`                           | `toggle-group`                         | `npx base-native add toggle-group`                         | `resizable`                      | `npx base-native add resizable`                      |
| `toast`                           | `npx base-native add toast`                           | `background-pattern`                   | `npx base-native add background-pattern`                   | `badge-group`                    | `npx base-native add badge-group`                    |
| `credit-card`                     | `npx base-native add credit-card`                     | `dot`                                  | `npx base-native add dot`                                  | `featured-icon`                  | `npx base-native add featured-icon`                  |
| `file-upload`                     | `npx base-native add file-upload`                     | `play-button`                          | `npx base-native add play-button`                          | `rating-badge`                   | `npx base-native add rating-badge`                   |
| `qr-code`                         | `npx base-native add qr-code`                         | `rating-stars`                         | `npx base-native add rating-stars`                         | `social-button`                  | `npx base-native add social-button`                  |
| `tag`                             | `npx base-native add tag`                             | `video-player`                         | `npx base-native add video-player`                         | `card-header`                    | `npx base-native add card-header`                    |
| `image-picker`                    | `npx base-native add image-picker`                    | `activity-gauge`                       | `npx base-native add activity-gauge`                       | `filter-bar`                     | `npx base-native add filter-bar`                     |
| `activity-feed`                   | `npx base-native add activity-feed`                   | `header-navigation`                    | `npx base-native add header-navigation`                    | `radar-chart`                    | `npx base-native add radar-chart`                    |
| `section-footer`                  | `npx base-native add section-footer`                  | `metric`                               | `npx base-native add metric`                               | `inline-cta`                     | `npx base-native add inline-cta`                     |
| `page-header`                     | `npx base-native add page-header`                     | `progress-steps`                       | `npx base-native add progress-steps`                       | `pie-chart`                      | `npx base-native add pie-chart`                      |
| `section-header`                  | `npx base-native add section-header`                  | `tree-view`                            | `npx base-native add tree-view`                            | `gradient-picker`                | `npx base-native add gradient-picker`                |
| `date-picker`                     | `npx base-native add date-picker`                     | `color-picker`                         | `npx base-native add color-picker`                         | `brand-mark`                     | `npx base-native add brand-mark`                     |
| `entrance`                        | `npx base-native add entrance`                        | `theme-toggle`                         | `npx base-native add theme-toggle`                         | `theme`                          | `npx base-native add theme`                          |
| `marks`                           | `npx base-native add marks`                           | `icon`                                 | `npx base-native add icon`                                 | `brand-icon`                     | `npx base-native add brand-icon`                     |
| `illustration`                    | `npx base-native add illustration`                    | `check-mark`                           | `npx base-native add check-mark`                           | `illustrations`                  | `npx base-native add illustrations`                  |
| `mobile-app-store-buttons`        | `npx base-native add mobile-app-store-buttons`        | `text-editors`                         | `npx base-native add text-editors`                         | `utility-buttons`                | `npx base-native add utility-buttons`                |
| `marketing-banners`               | `npx base-native add marketing-banners`               | `marketing-blog-sections`              | `npx base-native add marketing-blog-sections`              | `marketing-careers-sections`     | `npx base-native add marketing-careers-sections`     |
| `marketing-contact-sections`      | `npx base-native add marketing-contact-sections`      | `marketing-content-rich-text-sections` | `npx base-native add marketing-content-rich-text-sections` | `marketing-cta-sections`         | `npx base-native add marketing-cta-sections`         |
| `marketing-faq-sections`          | `npx base-native add marketing-faq-sections`          | `marketing-features-sections`          | `npx base-native add marketing-features-sections`          | `marketing-footers`              | `npx base-native add marketing-footers`              |
| `marketing-header-navigations`    | `npx base-native add marketing-header-navigations`    | `marketing-hero-headers`               | `npx base-native add marketing-hero-headers`               | `marketing-header-sections`      | `npx base-native add marketing-header-sections`      |
| `marketing-metrics-sections`      | `npx base-native add marketing-metrics-sections`      | `marketing-newsletter-ctas`            | `npx base-native add marketing-newsletter-ctas`            | `marketing-pricing-sections`     | `npx base-native add marketing-pricing-sections`     |
| `marketing-social-proof-sections` | `npx base-native add marketing-social-proof-sections` | `marketing-team-sections`              | `npx base-native add marketing-team-sections`              | `marketing-testimonial-sections` | `npx base-native add marketing-testimonial-sections` |
| `action-sheet`                    | `npx base-native add action-sheet`                    | `app-bar`                              | `npx base-native add app-bar`                              | `floating-button`                | `npx base-native add floating-button`                |
| `hint`                            | `npx base-native add hint`                            | `image-viewer`                         | `npx base-native add image-viewer`                         | `index-bar`                      | `npx base-native add index-bar`                      |
| `masked-field`                    | `npx base-native add masked-field`                    | `nav-bar`                              | `npx base-native add nav-bar`                              | `notice-bar`                     | `npx base-native add notice-bar`                     |
| `pull-to-refresh`                 | `npx base-native add pull-to-refresh`                 | `sortable-table`                       | `npx base-native add sortable-table`                       | `speed-dial`                     | `npx base-native add speed-dial`                     |
| `stepper`                         | `npx base-native add stepper`                         | `swipe-action`                         | `npx base-native add swipe-action`                         | `tab-bar`                        | `npx base-native add tab-bar`                        |
| `timeline`                        | `npx base-native add timeline`                        | `wheel-picker`                         | `npx base-native add wheel-picker`                         | `confetti`                       | `npx base-native add confetti`                       |
| `theme-provider`                  | `npx base-native add theme-provider`                  | `use-reduced-motion`                   | `npx base-native add use-reduced-motion`                   | `bottom-sheet`                   | `npx base-native add bottom-sheet`                   |
| `search-bar`                      | `npx base-native add search-bar`                      | `confirm-slider`                       | `npx base-native add confirm-slider`                       | `number-keypad`                  | `npx base-native add number-keypad`                  |
| `countdown`                       | `npx base-native add countdown`                       | `feature-tour`                         | `npx base-native add feature-tour`                         | `image-comparison`               | `npx base-native add image-comparison`               |
| `signature-pad`                   | `npx base-native add signature-pad`                   | `copy-button`                          | `npx base-native add copy-button`                          | `list-footer`                    | `npx base-native add list-footer`                    |
| `show-more`                       | `npx base-native add show-more`                       | `tags-input`                           | `npx base-native add tags-input`                           | `number-ticker`                  | `npx base-native add number-ticker`                  |
| `typewriter`                      | `npx base-native add typewriter`                      | `shimmer-text`                         | `npx base-native add shimmer-text`                         | `marquee`                        | `npx base-native add marquee`                        |
| `flip-card`                       | `npx base-native add flip-card`                       | `chat-input`                           | `npx base-native add chat-input`                           | `dial`                           | `npx base-native add dial`                           |
| `mood-slider`                     | `npx base-native add mood-slider`                     | `bill-splitter`                        | `npx base-native add bill-splitter`                        | `time-zone-ribbon`               | `npx base-native add time-zone-ribbon`               |
| `price-tug`                       | `npx base-native add price-tug`                       | `undo-button`                          | `npx base-native add undo-button`                          | `live-pill`                      | `npx base-native add live-pill`                      |
| `card-wallet`                     | `npx base-native add card-wallet`                     | `tear-ticket`                          | `npx base-native add tear-ticket`                          | `scratch-card`                   | `npx base-native add scratch-card`                   |
| `envelope`                        | `npx base-native add envelope`                        | `habit-garden`                         | `npx base-native add habit-garden`                         | `peek`                           | `npx base-native add peek`                           |
| `savings-jar`                     | `npx base-native add savings-jar`                     | `sun-path`                             | `npx base-native add sun-path`                             | `departure-board`                | `npx base-native add departure-board`                |
| `approval-card`                   | `npx base-native add approval-card`                   | `thinking-trail`                       | `npx base-native add thinking-trail`                       | `voice-orb`                      | `npx base-native add voice-orb`                      |
| `source-peek`                     | `npx base-native add source-peek`                     | `confidence-text`                      | `npx base-native add confidence-text`                      | `tape-measure`                   | `npx base-native add tape-measure`                   |
| `day-ring`                        | `npx base-native add day-ring`                        | `seat-map`                             | `npx base-native add seat-map`                             | `thumb-menu`                     | `npx base-native add thumb-menu`                     |
| `offline-outbox`                  | `npx base-native add offline-outbox`                  | `permission-preview`                   | `npx base-native add permission-preview`                   | `sort-deck`                      | `npx base-native add sort-deck`                      |
| `receipt-printer`                 | `npx base-native add receipt-printer`                 | `photo-pile`                           | `npx base-native add photo-pile`                           | `journey-line`                   | `npx base-native add journey-line`                   |
| `voice-note`                      | `npx base-native add voice-note`                      | `memory-shelf`                         | `npx base-native add memory-shelf`                         | `use-theme-spread`               | `npx base-native add use-theme-spread`               |
| `one-line`                        | `npx base-native add one-line`                        | `sand-plate`                           | `npx base-native add sand-plate`                           | `compass-field`                  | `npx base-native add compass-field`                  |
| `flock`                           | `npx base-native add flock`                           | `mercury`                              | `npx base-native add mercury`                              | `eclipse`                        | `npx base-native add eclipse`                        |
| `folded-paper`                    | `npx base-native add folded-paper`                    | `listener`                             | `npx base-native add listener`                             |                                  |                                                      |

## How it works

`packages/ui` holds the controls. Each one is imported as `base-native/<name>`. There is one export path per control and no index barrel. Theme values are available from `base-native/theme`. `apps/preview` in the repository is the gallery used to develop the package.

On the web, the frame on a component page is an iframe of that control's preview route. On a phone, the same frame renders the native control.

This is not a styling runtime. There is no NativeWind, Tailwind, Reanimated, Material theme, SwiftUI layer, or Jetpack Compose layer.

## Status and scope

Active. Version **3.0.0** is the current npm release. Peer dependencies are **React 19.3.1 and React Native 0.89.1**. Controls that draw flags, icons, charts, QR codes, and similar artwork use `react-native-svg`, which is installed as a direct dependency.

It does not style with Tailwind, and it does not wrap platform controls from SwiftUI or Jetpack Compose.

## Development

The gallery needs [pnpm](https://pnpm.io/) 10.

```bash
git clone https://github.com/YosefHayim/base-native.git
cd base-native
pnpm install
pnpm --filter preview dev:web
```

Open http://127.0.0.1:8090. Storybook runs at http://127.0.0.1:6006 after `pnpm storybook`.

```bash
pnpm lint
pnpm lint:eslint
pnpm typecheck
pnpm test
```

The package version lives only in `packages/ui/package.json`. An annotated `v*` tag on the default branch must match that version; the publish workflow ships it.

## Credits

Many of these components, and their look, were inspired by [Untitled UI](https://www.untitledui.com/). Credit for those designs goes to the Untitled UI team. base-native is an independent project and is not affiliated with Untitled UI.

## License

[MIT](https://github.com/YosefHayim/base-native/blob/main/packages/ui/LICENSE)
