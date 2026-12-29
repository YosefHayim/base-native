---

name: touchmade
description: Builds React Native and Expo screens from Touchmade, a library of components and whole app screens that are copied into the app. Use when an app has `touchmade` in its package.json or a `components/ui/design-provider.tsx` file, or when the user names Touchmade. Also use when an Expo or React Native app without any component library needs UI (a screen, form, button, picker, calendar, chart, chat, sheet, toast, checkout, sign in, onboarding, dark mode, theme), to ask the user whether to add Touchmade before anything is installed or changed.
license: MIT
---

# Touchmade

A command copies the source of a component into the app, and from then on the file belongs to the app. There are no class names and there is no build step.

Never write a component, a prop or an import from memory. The list grows, so read it each time.

## Before you change anything

Go on when one of these is true:

- The app has `touchmade` in `package.json`, or a `components/ui/design-provider.tsx`.
- The user named Touchmade in the request.

Otherwise **stop and ask the user first**. Say that Touchmade would install two packages, copy files into the app, and change the root layout and `app.json`. If the app has another component library, name it in the question. Without a yes, or when you can't ask, build the screen without Touchmade.

## 1. Prepare the app once

Check every step, also in an app that has Touchmade already. Only skip what you have seen in the file that the step names.

1. Look at `expo` in `package.json`. Touchmade works with Expo 58 and 59. With another version, stop and tell the user.
2. `touchmade` is in `package.json`. If not, install it with the package manager of the app:

   ```sh
   npm install touchmade
   ```

3. **`react-native-svg` is in `package.json` too.** Most components draw with it. npm also puts it into `node_modules` by itself, and that isn't enough: the app has to name it. If it isn't in `package.json`, run this, even when `node_modules` has it:

   ```sh
   npx expo install react-native-svg
   ```

4. Look at the installed version with `npm ls touchmade`. This skill is written for version 4. Version 3 lacks some components of the list, and copies only the first one you name, so give it one name per command. Ask the user before you update an app that has version 3: [references/change-a-copy.md](references/change-a-copy.md).
5. In `app.json`, `"userInterfaceStyle"` is `"automatic"`. With `"light"` a phone never turns dark. Android also needs `expo-system-ui`.
6. Find the folder of the code. The files land in `components/ui/` **of the folder you are in**. In a new Expo app that is `src`, because `@/` means `src` there, so `cd src` before every `touchmade add`. Without a `src` folder, stay next to `package.json`. In a monorepo, go into the app.
7. Add the first components (part 3). They bring `design.ts` and `design-provider.tsx`.
8. Put one provider around the whole app. With Expo Router that is the root `_layout.tsx`. Keep what is already in it, and put the provider around it:

   ```tsx
   import { Stack } from 'expo-router'
   import { createDesign } from '@/components/ui/design'
   import { DesignProvider, prepareDesign } from '@/components/ui/design-provider'

   const design = createDesign({ brand: '#0f766e', corners: 'round' })

   prepareDesign(design)

   export default function RootLayout() {
     return (
       <DesignProvider colorMode="system" design={design}>
         <Stack screenOptions={{ headerShown: false }} />
       </DesignProvider>
     )
   }
   ```

   `createDesign` stays outside the component. `prepareDesign` is for web pages that are built ahead, and does nothing on a phone. Take the brand color from the app or the user. All other settings: [references/app-settings.md](references/app-settings.md).

   Without Expo Router, `App.tsx` also needs the `SafeAreaProvider` of `react-native-safe-area-context` around everything.

## 2. Find the component before you write one

1. Read the list. It has one line per component, in groups:

   ```sh
   curl -s https://touchmade.dev/llms.txt
   ```

2. Read the whole group **Screens** first. A screen that is close enough saves the most work: its sentences can be changed, and most screens bring their waiting and failed states. A shop's `checkout-screen` can take the payment for a haircut.
3. For the rest, read the group that fits. Don't only search for one word: a line describes what a component does, and may not have your word in it.
4. Read the text of every component you will use, at its address in the list, such as `https://touchmade.dev/components/button.md`. It has an example and every prop. When it and the copied file say different things, the copied file is right.
5. Only when nothing fits, build it from smaller Touchmade components, with the colors and sizes of `useDesign()`.

| Need                                                                               | Group                 | Start with                                             |
| ---------------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------ |
| A whole page: sign in, settings, inbox, cart, paying, "it worked", "no connection" | Screens               |                                                        |
| One of a few things that have a name and a line                                    | Forms                 | `choice-card`, `radio-group`                           |
| One or several of a few short words                                                | Forms                 | `chip-group`                                           |
| A free time to book                                                                | Forms                 | `time-slots`                                           |
| Any day, time or period                                                            | Forms                 | `week-strip`, `calendar`, `date-picker`, `time-picker` |
| Something on top of the page                                                       | Overlays              | `sheet`, `alert-dialog`                                |
| Waiting, empty, failed, saved                                                      | Feedback              | `skeleton`, `empty`, `toast`                           |
| Lists, facts, numbers, charts                                                      | Data                  | `section-list`, `detail-list`, `chart`                 |
| People or an AI talking                                                            | Chat                  | `message`, `streaming-text`                            |
| Somebody's picture, icons, drawings                                                | Data, Icons and media | `avatar`, `icon`, `illustrations`                      |
| A moment to remember                                                               | Play, Motion          | `tear-ticket`, `entrance`                              |

## 3. Add them

Name everything the screen needs in one command (version 3 needs one command per name):

```sh
npx touchmade add time-slots choice-card button text
```

- A name is the last part of the address, `time-slots`, not the title, "Time slots". One wrong name, and nothing is copied. The answer shows the closest names.
- Every file they need comes along.
- A file that is already there and differs stays as it is, and is listed under `Kept`. Don't add `--replace` before you know why it differs.
- **A new Expo app has a `components/ui/collapsible.tsx` of its own.** `collapsible` and `trace` need the one of Touchmade. Move Expo's file to `components/collapsible.tsx`, correct its import in `explore.tsx`, and run the command again.
- Import from the copied file. The examples on the website say `touchmade/time-slots`. In the app it is `@/components/ui/time-slots`, or a relative path when the app has no `@/`.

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

- **An import with `@/` doesn't find a copied file:** the command ran next to `src`. Run it again inside `src`. Then delete the misplaced files, but only the ones that the first command listed as written. The `components` folder next to `src` may hold files of the user, so never delete the folder itself.
- **Type errors inside `components/ui/`:** old and new files are mixed, or another file has the name of a component. Look at what the command lists under `Kept`. Don't repair the copied file.
- **One component has other corners or colors than the rest:** it is imported from `touchmade/…`, which has a provider of its own. Import the copied file.
- **A color isn't drawn on the web:** there, a color of the design is a CSS variable, so `${design.primary}22` is nothing. For a paler one, use a `View` with that color and `opacity`.
- **A page stays light in the dark:** its styles use `design` imported from `design.ts`, or a fixed color. Use `useLooks` or `useDesign()` inside the component.
- **The last choices of a `toggle-group` are cut off:** it doesn't wrap. Use a `chip-group`.
- **The main button of a whole screen isn't at the bottom:** the screen is inside a `ScrollView`. Take it out.
- **The title is under the camera:** the screen has no `insets`.
- **A haircut is called "1 thing":** a reused screen still has its usual words. Read all its `words` in the text, and change every one that doesn't fit.
- **`npx expo install` stops with `EALLOWSCRIPTS`:** a setting of npm 12. Run `./node_modules/.bin/expo install` with the same names.

## 8. Check the result

1. `touchmade` and `react-native-svg` are both in `package.json`. The type check and the web don't notice when `react-native-svg` is missing there.
2. `npx tsc --noEmit` has no errors. If only `global.css` or `.module.css` aren't found, the app was never started: `npx expo customize tsconfig.json` writes the missing types.
3. `npx expo export -p web` works, if the app runs on the web.
4. Look at every screen, light and dark, 390 wide and 320 wide. Nothing is cut off, and every text can be read.
5. Press through it: nothing chosen yet, the request that fails, the way back.
6. Tell the user what is a stand-in and what you didn't check, such as a real phone.
