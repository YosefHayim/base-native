---

name: touchmade
description: Builds React Native and Expo screens from Touchmade, a library of components and whole app screens that are copied into the app. Use when an app has `touchmade` in its package.json or a `components/ui/design-provider.tsx` file, when the user names Touchmade, or when an Expo or React Native app needs UI (a screen, form, button, picker, calendar, chart, chat, sheet, toast, checkout, sign in, onboarding, dark mode, theme) and has no other component library.
license: MIT
---

# Touchmade

A command copies the source of a component into the app, and from then on the file belongs to the app. There are no class names and there is no build step.

Never write a component, a prop or an import from memory. The list grows, so read it each time.

If the app already uses another component library, ask the user before you add this one.

## 1. Prepare the app once

Skip what is already there.

1. Look at `expo` in `package.json`. Touchmade works with Expo 58 and 59. With another version, stop and tell the user.
2. Install the package and what the components need, with the package manager of the app:

   ```sh
   npm install touchmade
   npx expo install react-native-svg react-native-safe-area-context
   ```

   An app for the web also needs `npx expo install react-dom react-native-web`.
3. In `app.json`, set `"userInterfaceStyle": "automatic"`. With `"light"`, which some templates have, a phone never turns dark. Android also needs `npx expo install expo-system-ui`.
4. Copy [assets/touchmade-types.d.ts](assets/touchmade-types.d.ts) into the root of the app. Without it, some components of version 3.0.0 have type errors about `dir`, `inert` or `touchAction`.
5. Add the first component (part 3). It brings `design.ts` and `design-provider.tsx`.
6. Put one provider around the whole app: in `App.tsx`, or in the root `_layout.tsx` with Expo Router.

   ```tsx
   import { SafeAreaProvider } from 'react-native-safe-area-context'
   import { createDesign } from './components/ui/design'
   import { DesignProvider } from './components/ui/design-provider'

   const design = createDesign({ brand: '#0f766e', corners: 'round' })

   export default function App() {
     return (
       <SafeAreaProvider>
         <DesignProvider colorMode="system" design={design}>
           <Home />
         </DesignProvider>
       </SafeAreaProvider>
     )
   }
   ```

   `createDesign` stays outside the component. Take the brand color from the app or the user. All other settings: [references/app-settings.md](references/app-settings.md).

## 2. Find the component before you write one

1. Read the list. It has one line per component, in groups:

   ```sh
   curl -s https://yosefhayim.github.io/touchmade/llms.txt
   ```

2. Read the whole group **Screens** first. A screen that is close enough saves the most work: its sentences can be changed, and most screens bring their waiting and failed states. A shop's `checkout-screen` can take the payment for a haircut.
3. For the rest, read the group that fits. Don't only search for one word: a line describes what a component does, and may not have your word in it.
4. Read the text of every component you will use, at its address in the list, such as `https://yosefhayim.github.io/touchmade/components/button.md`. It has an example and every prop. What it leaves open, the copied file answers.
5. Only when nothing fits, build it from smaller Touchmade components, with the colors and sizes of `useDesign()`.

| Need                                                                               | Group                 | Start with                                             |
| ---------------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------ |
| A whole page: sign in, settings, inbox, cart, paying, "it worked", "no connection" | Screens               |                                                        |
| One of a few things that have a name and a line                                    | Forms                 | `choice-card`, `radio-group`                           |
| One of a few short words, such as free hours                                       | Actions               | `toggle-group`                                         |
| A day, a time, a period                                                            | Forms                 | `week-strip`, `calendar`, `date-picker`, `time-picker` |
| Something on top of the page                                                       | Overlays              | `sheet`, `alert-dialog`                                |
| Waiting, empty, failed, saved                                                      | Feedback              | `skeleton`, `empty`, `toast`                           |
| Lists, facts, numbers, charts                                                      | Data                  | `section-list`, `detail-list`, `chart`                 |
| People or an AI talking                                                            | Chat                  | `message`, `streaming-text`                            |
| Somebody's picture, icons, drawings                                                | Data, Icons and media | `avatar`, `icon`, `illustrations`                      |
| A moment to remember                                                               | Play, Motion          | `tear-ticket`, `entrance`                              |

## 3. Add it

```sh
npx touchmade add week-strip
```

- The name is the last part of the address, `week-strip`, not the title, "Week strip". `unknown component` means the name is wrong, or the installed package is older than the website.
- The files land in `components/ui/` **of the folder you are in**, together with every file they need. If the app keeps its code in `src`, run it there, always in the same folder.
- A file that is already there stays as it is.
- Import from the copied file. The examples on the website say `touchmade/week-strip`. In the app it is `./components/ui/week-strip`.

## 4. Change how it looks

Stop at the first one that does the job:

1. A setting of the whole app, in `createDesign`: brand, corners, density, font, shadows, motion, single colors.
2. A prop: `variant`, `size`, `labels` or `words`, and `style` for the outside.
3. The copied file. Read [references/change-a-copy.md](references/change-a-copy.md) first, or the next update throws your change away.

## 5. Put a screen together

Read [references/app-screens.md](references/app-screens.md) before your first screen. It has a page to start from, and the rules for space, light and dark, right to left, movement, screen readers and the keyboard.

## 6. What the app brings

Touchmade has no camera, map, payment, sign-in or AI of its own, and never asks the phone for a permission. The app connects them:

- **Camera, map:** as `children`. Your own view fills the component.
- **Payment, sign-in, any request:** an `on…` prop that returns a promise. The component shows the waiting and the answer.
- **AI:** you call the model, and hand over the text and a `status`.
- **Clipboard, sharing:** a callback, such as `onCopy`.
- **Vibration:** `vibrate` on the `DesignProvider`.

The text of the component has the exact props and an example. Ask the user before you add a package for this. Without a server, write a stand-in function with the type of the prop, and tell the user that it is one. For payments, follow the warning in the text of the component: the server must charge every payment only once.

## 7. Common mistakes

- **Type errors about `dir`, `inert` or `touchAction` inside `components/ui/`:** the types are missing. Part 1, step 4.
- **One component has other corners or colors than the rest:** it is imported from `touchmade/…`, which has a provider of its own. Import the copied file.
- **A color isn't drawn on the web:** there, a color of the design is a CSS variable, so `${design.primary}22` is nothing. For a paler one, use a `View` with that color and `opacity`.
- **A page stays light on a phone:** `import { design }` is always the light look. Use `useDesign()` inside a component. Or `app.json` still says `"light"`.
- **The last choices of a `toggle-group` are cut off:** it doesn't wrap by itself. Give it `spacing={8}` and `style={{ flexWrap: 'wrap' }}`.
- **The main button of a whole screen isn't at the bottom:** the screen is inside a `ScrollView`. Take it out.
- **The title is under the camera:** the screen has no `insets`.
- **A haircut is called "1 thing":** a reused screen still has its usual words. Read all its `words` in the text, and change every one that doesn't fit.
- **Your changes are gone after an update:** `--replace` also takes shared files. See [references/change-a-copy.md](references/change-a-copy.md).
- **`npx expo install` stops with `EALLOWSCRIPTS`:** a setting of npm 12. Run `./node_modules/.bin/expo install` with the same names.

## 8. Check the result

1. `npx tsc --noEmit` has no errors.
2. `npx expo export -p web` works, if the app runs on the web.
3. Look at every screen, light and dark, 390 wide and 320 wide. Nothing is cut off, and every text can be read.
4. Press through it: nothing chosen yet, the request that fails, the way back.
5. Tell the user what is a stand-in and what you didn't check, such as a real phone.
