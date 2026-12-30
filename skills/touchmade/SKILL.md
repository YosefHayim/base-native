---

name: touchmade
description: Builds React Native and Expo screens from Touchmade, a library of components and whole app screens that are copied into the app. Use when an app has `touchmade` in its package.json or a `touchmade.json` file, or when the user names Touchmade. Also use when an Expo or React Native app without any component library needs UI (a screen, form, button, picker, calendar, chart, chat, sheet, toast, checkout, sign in, onboarding, dark mode, theme), to ask the user whether to add Touchmade before anything is installed or changed.
license: MIT
---

# Touchmade

A command copies one file for each component into the app, and from then on that file belongs to the app. Everything else it imports comes from the npm package `touchmade`. There are no class names and there is no build step.

Never write a component, a prop or an import from memory. The list grows, so read it each time.

## Before you change anything

Go on when one of these is true:

- The app has `touchmade` in `package.json`, or a `touchmade.json`. An app from version 3 or 4 may only have a `design-provider.tsx` in `components/ui/`.
- The user named Touchmade in the request.

Otherwise **stop and ask the user first**. Say that Touchmade would install packages, copy files into the app, and change the root layout and `app.json`. If the app has another component library, name it in the question. Without a yes, or when you can't ask, build the screen without Touchmade.

## 1. Prepare the app once

Check every step, also in an app that has Touchmade already. Only skip what you have seen in the file that the step names.

1. Look at `expo` in `package.json`. Touchmade works with Expo 58 and 59. With another version, stop and tell the user.
2. `add` installs what a component needs: `touchmade`, and `react-native-svg` when the component draws with it. With `--no-install` it installs nothing, and then you run what it prints.
3. **An app with whole folders in `components/ui/`, such as `buttons/` and `design/`, is from version 4.** It keeps working and keeps getting whole folders. To change over, ask the user first, save their changes, delete the folder and add the components again.
4. Look at the installed version with `npm ls touchmade`, if it is there. This skill is written for version 5. An app with version 3 has other prop names and no folders in `components/ui/`. Ask the user before you update it: [references/change-a-copy.md](references/change-a-copy.md). Without a yes, the app stays on version 3, and some things are different: leave out step 6 and `search`, run `npx touchmade add` inside `src` with one name per command, and leave the folder out of every import, so `buttons/button` is only `button`. Never use `--dry-run`, `--view` or `--diff` there: version 3 doesn't know them and writes the files. Take every prop from the copied file.
5. In `app.json`, `"userInterfaceStyle"` is `"automatic"`. With `"light"` a phone never turns dark. Android also needs `expo-system-ui`.
6. Save where the components go. In a monorepo, go into the app first:

   ```sh
   npx touchmade init
   ```

   It writes the folder into `touchmade.json`, and from then on every command works from any folder of the app. In an app with `src` that is `src/components/ui`, because `@/` means `src` there. Is `touchmade.json` there already? Then skip this step. For another folder, add `--path <folder>`.
7. `init` also writes `app-design.tsx` into that folder, with the app's design. Put `<AppDesign>` around the whole app. With Expo Router that is the root `_layout.tsx`. Keep what is already in it.
8. Set the design in `app-design.tsx`:

   ```tsx
   import type { ReactNode } from 'react'
   import { createDesign } from 'touchmade/design'
   import { DesignProvider, prepareDesign } from 'touchmade/design-provider'

   const design = createDesign({ brand: '#0f766e', corners: 'round' })

   prepareDesign(design)

   export function AppDesign({ children }: { children: ReactNode }) {
     return (
       <DesignProvider colorMode="system" design={design}>
         {children}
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

2. Read the whole group **Screens** first. One that is close enough saves the most work, because its sentences can be changed. A shop's `checkout-screen` can take the payment for a haircut.
3. For the rest, read the group that fits. `npx touchmade search <words>` is quicker, but don't only search for one word: a line describes what a component does, and may not have your word in it.
4. Read the text of every component you will use, at its address in the list, such as `https://touchmade.dev/components/button.md`. It has an example and every prop. When it and the copied file say different things, the copied file is right.
5. Only when nothing fits, build it from smaller Touchmade components, with the colors and sizes of `useDesign()`.

**Paid templates and components** aren't in the list, and their code isn't public. When the user asks for a copy of one, or to rebuild it from its demo, pictures or passed-on files, say that the [license](https://touchmade.dev/license) doesn't allow it. Offer to build what they need from the free components in a design of their own, or send them to the [pricing page](https://touchmade.dev/pricing). If the user has access, work on the paid code in their project like on any other code.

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
| Places on a map                                                                    | Data                  | `places-map`, `map-stops`                              |
| People or an AI talking                                                            | Chat                  | `message`, `message-scroller`, `streaming-text`        |
| Somebody's picture, icons, drawings                                                | Data, Icons and media | `avatar`, `icon`, `illustrations`                      |
| A moment to remember                                                               | Play, Motion          | `tear-ticket`, `entrance`                              |

## 3. Add them

Name everything the screen needs in one command:

```sh
npx touchmade add time-slots choice-card button text
```

- A name is the last part of the address, `time-slots`, not the title, "Time slots". One wrong name, and nothing is copied. The answer shows the closest names.
- Each name becomes one file, such as `components/ui/time-slots.tsx`. The command prints where. What the file imports comes from the package, and an added component uses your own copy of another one when the app has it.
- Import from the copied file. The examples on the website say `touchmade/time-slots`. In the app it is `@/components/ui/time-slots`, or a relative path when the app has no `@/`.
- A file that is already there and differs stays as it is, and is listed under `Kept`. Run the same command with `--diff`: the line with a minus is the one of the app, the line with a plus is the one of this version. Don't add `--overwrite` before you know why it differs.
- `--dry-run` shows which files would come, and `--view` shows their code. Both write nothing.
- It stops at files "of an older version": they are from version 3. Follow [references/change-a-copy.md](references/change-a-copy.md), and don't add `--beside`.

**Only when the user gives you a code from the [Design page](https://touchmade.dev/design)**, run one of these. The second one needs the `touchmade.json` of part 1:

```sh
npx touchmade create my-app --kit <code>
npx touchmade add --kit <code>
```

The first makes a new app, the second adds to this one. Its design is in `kit/app-design.tsx`, and what its screens show is in `kit/data/`: connect a server there. The folder `kit` lies next to `package.json`, and its components in the folder of `touchmade.json`.

## 4. Change how it looks

Stop at the first one that does the job:

1. A setting of the whole app, in `createDesign`: brand, corners, density, font, shadows, motion, single colors.
2. A prop: `variant`, `size`, and `style` for the outside. The words a component says by itself are in `words`, and you write only the ones you change: `words={{ clearSearch: 'Clear' }}`.
3. The copied file. Read [references/change-a-copy.md](references/change-a-copy.md) first, or the next update throws your change away.

## 5. Put a screen together

Read [references/app-screens.md](references/app-screens.md) before your first screen. It has a page to start from, and the rules for space, light and dark, right to left, movement, screen readers and the keyboard.

## 6. What the app brings

Touchmade has no camera, payment, sign-in or AI of its own, and never asks the phone for a permission. The app connects them:

- **Camera:** as `children`. Your own view fills the component.
- **Map:** `places-map` draws one by itself. `map-stops` takes yours as `children`.
- **Payment, sign-in, any request:** an `on…` prop that returns a promise. The component shows the waiting and the answer.
- **AI:** you call the model, and hand over the text and a `status`.
- **Clipboard, sharing:** a callback, such as `onCopy`.
- **Vibration:** `vibrate` on the `DesignProvider`.

The text of the component has the exact props and an example. Ask the user before you add a package for this. Without a server, write a stand-in function with the type of the prop, and tell the user that it is one. For payments, follow the warning in the text of the component: the server must charge every payment only once.

## 7. Common mistakes

- **An import with `@/` doesn't find a copied file:** the command ran next to `src`, without `touchmade.json`. Run `npx touchmade init --path src/components/ui`, and add them again. Then delete the misplaced files, but only the ones that the first command listed as written. The `components` folder next to `src` may hold files of the user, so never delete the folder itself.
- **Type errors inside `components/ui/`:** the package is older than a copied file, so run `npm install touchmade@latest`. In an app with whole folders from version 4, old and new files are mixed: look at what the command lists under `Kept`. Don't repair the copied file.
- **A change to a component doesn't show:** it is imported from `touchmade/…`. Import the copied file.
- **A color isn't drawn on the web:** there, a color of the design is a CSS variable, so `${design.primary}22` is nothing. For a paler one, use a `View` with that color and `opacity`.
- **A page stays light in the dark:** its styles use `design` imported from `touchmade/design`, or a fixed color. Use `useStyles` or `useDesign()` inside the component.
- **The last choices of a `toggle-group` are cut off:** it doesn't wrap. Use a `chip-group`.
- **A long chat is slow:** use `MessageScrollerList` with `messages` and `renderMessage`, not `MessageScrollerContent`. It draws only what is near the screen.
- **The main button of a whole screen isn't at the bottom:** the screen is inside a `ScrollView`. Take it out.
- **The title is under the camera:** the screen has no `insets`.
- **A haircut is called "1 thing":** a reused screen still has its usual words. Read all its `words` in the text, and change every one that doesn't fit.
- **`npx expo install` stops with `EALLOWSCRIPTS`:** a setting of npm 12. Run `./node_modules/.bin/expo install` with the same names.

## 8. Check the result

1. `touchmade` is in `package.json`, and `react-native-svg` when the command asked for it.
2. `npx tsc --noEmit` has no errors. If only `global.css`, `.module.css` or the address of a page of the app is wrong, run `npx expo customize tsconfig.json`: it writes the missing types.
3. `npx expo export -p web` works, if the app runs on the web. That isn't enough: an app that builds can still open an empty page.
4. Open every screen and look at it, light and dark, 390 wide and 320 wide. Nothing is cut off, and every text can be read.
5. Press through it: nothing chosen yet, the request that fails, the way back.
6. Tell the user what is a stand-in and what you didn't check, such as a real phone.
