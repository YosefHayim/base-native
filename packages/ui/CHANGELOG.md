# What changed in Touchmade

## Unreleased

- The sign-in and sign-up forms refuse an email address with two dots in a row after the @, such as `noa@example..com`.

## 6.0.1

Repairs only. Components that you copied with 6.0.0 keep working after `npm install touchmade@latest`, and most repairs come with the package alone. These copied files changed too: `brand-icon`, `detail-list`, `file-icon`, `flag`, `gauge`, `journey-line`, `radar-chart`, `seat-map`, `share-sheet`, `sticker-peel`, `tag`, `theme-toggle`, `thinking-trail`, `video-player` and `waiting-shutter`. If you use one of them, take its new file, such as `npx touchmade add journey-line --overwrite`. That replaces the lines you changed yourself, so commit first.

- On a phone, long numbers beside a chart, such as €1,500, are no longer cut to "€1,…".
- Letters are no longer cut when the phone shows larger text: in the radar chart, the gauge, the candle timer, the page numbers of the document viewer, the share sheet, the thinking trail and the waiting shutter. The title of a navigation bar and the numbers of the radio tuner keep their size.
- With larger text, the times of the journey line stay on one line, and the weekly hours show whole names of days.
- A screen reader says the name of the full screen button in the video player. Translate it with `words.fullScreen`.
- The words of a button stay while it turns off or on. Before, they were gone for a moment, in every look.
- On the web, a screen reader passes over an icon without a label, still, moving, or one that your app puts into a `Button`. Before, it could read an image without a name for each part of the icon. An icon in an element with a label is read once, with that label.
- Deep carousel: on an iPhone the cards no longer cut through each other.
- Carousel: with a part of the next slide in view, such as `visibleCount={1.2}`, the name, the dots and the buttons follow every slide, also the last one. In a browser, several slides in view now come to rest in their place after a swipe.
- On Android, a sheet or a step tray that opens while someone types no longer lies behind the keyboard when they type on in it.
- A toast at the bottom of a page stands above an open keyboard, on iPhone and on Android. It lay behind it.
- On an iPhone, the sound wave of a voice note and the tilt and zoom controls of the image cropper are back. They were squeezed to nothing.
- On a phone, a part that you place with `alignSelf`, such as a toggle group in the middle, is only as high as what is in it. It could take all the free height and push the rest of the page away.
- On a phone that reads from right to left, code is read from the left, the seats of a room are not mirrored, and a sticker with a lifted corner stays in its place.
- On Android, a heading in the text editor stays readable while you type on another line. It vanished, was cut off, or ran together with the line below. The lines in the field stand a little closer together there.

## 6.0.0

Touchmade works on three more versions of Expo, and eleven components ask for less. 23 of the files that you copied with version 5 have to be added again.

### Coming from version 5

These copied files don't fit the new package. With some of them the app doesn't start, others only fail the type check:

`alert`, `app-bar`, `avatar`, `card-wallet`, `carousel`, `day-ring`, `file-upload`, `floating-toolbar`, `flying-progress`, `header-navigation`, `mini-player`, `moon-dial`, `pagination`, `photo-grid`, `progress-steps`, `rating-stars`, `reaction-picker`, `status-button`, `story-viewer`, `swipe-reply`, `tabs`, `teleprompter` and `time-zone-ribbon`

1. Save your own changes to those that you have, because the next steps replace the files.
2. Update the package: `npm install touchmade@latest`
3. Add them again, such as `npx touchmade add alert tabs --overwrite`. Name only the ones that you have: the command adds every component that you name.
4. Put your changes back.

### What is different

- Works in apps on Expo 55, 56 and 57 too, not only on 58 and 59. One thing is different in Expo 55: on Android, components don't hear the keys of a connected keyboard, because React Native sends them only since Expo 56.
- A disabled icon button with the `Key` movement has no edge any more, as other disabled keys. On Android the edge showed through the faded button.
- A page with very many buttons stays quicker. When the words, the icon or the `onPress` of a button change, only these are drawn again. With 200 buttons that all get new words, an iPhone 17 Pro needs about half the JavaScript time. Android phones are not measured yet. An app with its own `button.tsx` needs the new `useButtonPlate` in it: add the button again with `--overwrite`.
- The sign in and sign up screens bring only the 13 company logos they can show, not every logo of `BrandIcon`. A page with one loads about 22 KB less.
- On Android, an open keyboard no longer squashes a screen that has a field and a button under it.
- On iPhone, the buttons of the story and image viewers stand below the clock.
- On iPhone, dragging sideways on a slider, price range, picture comparison, video trimmer, sound wave and other such controls no longer goes back to the last screen.
- Scrolling the page with a finger on a `Slider` no longer changes its value. A tap or a sideways drag sets it, so the value of a tap arrives when the finger lifts, and a press alone moves nothing.
- On the web, a component used without `<AppDesign>` has the usual light colors instead of none.
- On the web, line signs, crossed out text, straight line icons and the skeleton light no longer show the red error "Invalid style property of direction".
- The space bar ticks a checkbox, turns a switch and picks a choice on the web, also with react-native-web 0.21.
- A very long text in a dialog, an alert dialog, a sheet, an action sheet or a command window scrolls, and the buttons stay on the screen. This also holds with large text, above the keyboard and on a phone on its side.
- A `Checkbox` without `onCheckedChange`, and a `RadioGroup` with a `value` and without `onValueChange`, only show their state. A press on them goes to the row around them. `Switch` can do this too: its `onCheckedChange` is now optional.
- `movement={null}` keeps a button fully still. It no longer gets a little smaller while it is pressed.
- The page of `Glass` now says which words stay readable on any picture: those in the main text color. Gray words need `variant="solid"`.
- `TextField` takes `onSubmitEditing` and `autoFocus`.
- Eleven more icons can move, such as `touchmade/moving-icons/search`, so now there are twenty. New are star, bookmark, plus, upload, send, refresh, eye, volume, search, menu and bag.
- `npx touchmade add moving-number` copies a file that compiles.
- `TooltipTrigger` and `ContextMenuTrigger` take `asChild`, to go around a button or a row without a button of their own.
- `style` on `Tooltip` now styles the box around the trigger. Style the bubble on `TooltipContent`.
- `AvatarImage` shows a photo of the app too: `src={require('./maya.webp')}`.
- `Avatar` shows that a person pays: `plan="Pro"`. Choose the look once, with `createDesign({ plans: { look: eclipsePlans, names: ['Plus', 'Pro'] } })`: a small mark, a ring, a label, `plan-bezel`, `plan-eclipse` or `plan-banknote`. Your app only gets the looks that it imports, and the mark. A trial, a failed payment and an ended plan show only with `ownPicture`. **Add it again:** `npx touchmade add avatar --overwrite`. Without that, an `avatar.tsx` that you copied before no longer runs, also without a plan, because `AvatarPresence` left `touchmade/parts/avatar-parts`. That replaces your changes in the file, so save them first.
- On an iPhone, VoiceOver stops at an `Avatar` with a `name` and says it, with the plan and the presence. A row that can be pressed is still read once. If the name stands right beside the avatar, put `aria-hidden` on a view around the avatar, so nobody hears it twice.
- `DirectionProvider` turns the layout on phones too, not only on the web.
- On Android, hidden measuring texts no longer show as black text.
- Some files under `touchmade/parts/` have new names, such as `status-button-places` in place of `status-button-pose`, and some no longer export a value that is now shared, such as `PRESS_AREA`. Only a file of your own that imports one of them needs a change.
- The slides of a `Carousel` no longer touch while they move. There is a gap between them, and a slide at rest still fills its place. With more than one in view the gap is wider than before. It is `slideGap` in `carousel.tsx`. **Add it again:** `npx touchmade add carousel --overwrite`. Without that, TypeScript refuses the file you copied, because `peekTrackStyle` is gone. It still runs, with the old gap of 8.
- When the `text` of a `QrCode` changes, its squares slide to their new places. Codes of another size fade.
- A right code in `InputOTP` lets a green light run through its boxes and ends in a check. A wrong one shakes once and shows a cross, also when the code before it was wrong too. On the web a screen reader hears that the field is invalid. On a phone, say it with a text of your own. A file that you copied earlier needs `--overwrite` to show the light and the signs.
- `RatingStars` are gold with a darker edge, also under the mouse. Given stars answer one after the other. With a `color` of your own the color stays: `color={design.foreground}` brings the black stars back. **Add it again:** `npx touchmade add rating-stars --overwrite`. Without that, TypeScript refuses the file you copied, because `edgeColor` is missing. It still runs, with black stars.
- The stars of a `ReviewSummary` are gold too. A file that you copied earlier keeps them black until `npx touchmade add review-summary --overwrite`.
- A carousel can lose slides while a later one is open. It goes to the last one that is left, and no longer crashes.
- Right to left, a carousel moves its slides with its dots, and its arrows point the way the slides go.
- Charts draw losses below a zero line, in every type and also sideways. Stacked losses stack down from zero.
- One missing number (`NaN`) leaves one gap in a chart, and is read as "–". Before, it could empty the whole chart. This holds for all charts with a list of numbers.
- Two places of a chart, two spokes of a `RadarChart` and two slides of a carousel may have the same name.
- `flex: 1` and a width in percent work in a row for `Skeleton`, `Alert`, `AspectRatio`, `Attachment`, `Badge`, `Bubble`, `ButtonGroup`, `Card`, `Carousel`, `Collapsible`, `Item`, `Kbd`, `Label`, `Marker`, `Menubar`, `MessageScroller`, `NativeSelect`, `NavigationMenu`, `Pagination`, `PullToRefresh`, `RadioGroup`, `ScrollArea`, `Spinner` and `ToggleGroup`.
- `TabsTrigger` takes a `label` for screen readers. A tab that shows more than words, such as an icon, needs one.
- A `DatePicker` for only a time names the same time that it saves when there is an earliest or latest one.
- Eleven components need fewer props, because they now work out the rest by themselves. What you already pass still wins, apart from the next two lines.
  - `Pagination` keeps its own page when you pass no `currentLabel`, starts on the first page or on `defaultCurrentLabel`, and says "Previous", "Next" and "Page 2 of 10" itself. When the list gets shorter and its page is gone, it goes to the last one. Leave out `framed`, `showBreak` and `centered` when they are `false`.
  - `ProgressSteps`, `HeaderNavigation`, `FileUpload`, `SpeedDial`, `UtilityButton`, `UtilityCloseButton` and `CodeBlockCopyButton` bring their own words, and say them in the language of your app.
  - `CodeBlockCopyButton` without `value` copies the code of the block it stands in, also when a `View` stands around its lines. It reads text and `CodeBlockLine`. Pass `value` when anything else draws a line or stands beside one, or when the button stands outside a block: without `value` it then copies nothing, and the console says so.
  - `Metric`, `TreeView`, `TabBar`, `AppBar`, the steps of `ProgressSteps` and the links of `HeaderNavigation` need no `null`, `false` or empty list for what they don't have.
- Remove `id` from the buttons of a `SpeedDial` and `name` from the commands of an `AppBar`. The label tells them apart, so each one needs its own.
- A command of an `AppBar` without a press has no `onPress`. Write that in place of `onPress: null`.
- An older copy of `UtilityButton`, `CodeBlock`, `TreeView` or `TabBar` keeps working. To use the shorter way there too, add it again: `npx touchmade add tree-view --overwrite`. It replaces your changes in that file, so save them first.
- In an app with whole folders, `design/design.ts` needs `TOUCH_SIDE` for components that you add from now on. `--overwrite` brings it.
- Inside the package, each component with several files has its own folder, such as `src/buttons/copy-button/parts.tsx`. Apart from those few under `touchmade/parts/`, every import from `touchmade` stays as it is. In about a third of the copied files the import lines have another order. `npx touchmade info` lists those as changed although nobody changed them, and `--diff` shows it. Your copy keeps working as it is, and `--overwrite` brings the new order.

## 5.0.0

`npx touchmade add button` now writes one file, `components/ui/button.tsx` (`src/components/ui/button.tsx` in an app with a `src` folder). Its other imports come from the `touchmade` package.

- The command installs `touchmade`, and `react-native-svg` only when the component draws with it. `--no-install` skips that. `react-native-svg` is now an optional peer dependency.
- That one file holds the look: colors, sizes, texts and the order of the parts. Touch, keyboard, animation and what a screen reader says come from the package. All copied files together are 44% shorter than before.
- The shared parts are updated through npm. Only the copied file is your app's own.
- Arrows, checks, crosses and other icons of straight lines are plain views. 98 of the 371 components work without `react-native-svg`, up from 69.
- If your app has its own copy of a button, other components you add use that copy. A part that stays in the package keeps the button of the package.
- When your app has an older `touchmade`, `add` installs the one that the new component needs.
- `npx touchmade init` writes `touchmade.json` and `components/ui/app-design.tsx`, with your app's design.
- A kit copies only what was picked.
- New names: `useStyles`, `createStyles` and `prepareStyles` replace `useLooks`, `createLooks` and `prepareLooks`.
- The theme button has no border or background any more, and draws a new, larger sun and moon. Its effects and scenes keep working by name, but the website shows only `circle`, `soft-circle` and `fade`.

### Coming from version 4

An app with components in folders keeps working and keeps getting whole folders. To change over:

1. Save your own changes to the files in `components/ui`.
2. Delete the folder.
3. Add your components again, then put your changes back.

### The button does one job

A button with a label, an icon, a look, a size and `onPress` or `disabled` needs no change. What it did besides a press is now a component of its own, so you add it only when you need it.

| In version 4                                                                         | Now                                                                      |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `<Button status onStatusChange failedReason>`                                        | `<StatusButton status onStatusChange failedReason>`                      |
| `<Button disabled disabledReason>`                                                   | `<StatusButton disabled disabledReason>`                                 |
| `<Button confirm={{ question: 'Sure?', yes: 'Delete', no: 'Keep' }}>`                | `<ConfirmButton question="Sure?" words={{ yes: 'Delete', no: 'Keep' }}>` |
| `<Button count hasDot>`                                                              | `<CountButton count hasDot>`                                             |
| The words `button.finished`, `button.failed`, `button.loading` and `button.tryAgain` | `statusButton.finished` and so on                                        |
| The words `button.yes` and `button.no`                                               | `confirmButton.yes` and `confirmButton.no`                               |

A button can't count and show a status at the same time any more.

### Screens are made of areas

A screen is now a short list of its areas, such as the form, the other ways to sign in and the link to sign up. Delete a line to take an area out, or add one area to a screen of your own: `npx touchmade add other-ways-to-sign-in`.

The sign in and sign up screens take one list of ways, and one function for all of them:

| In version 4                                               | Now                                                                   |
| ---------------------------------------------------------- | --------------------------------------------------------------------- |
| `<SignInScreen onApple={withApple} onGoogle={withGoogle}>` | `<SignInScreen ways={['apple', 'google']} onSignInWith={signInWith}>` |
| `<SignInScreen onPasskey={withPasskey}>`                   | `<SignInScreen ways={['passkey']} onSignInWith={signInWith}>`         |

Your editor suggests all 16 ways, such as `'github'`, `'microsoft'`, `'phone'` and `'email-link'`.

### New

- **Five ways a button moves:** Liquid, as before, and Jelly, Key, Ink and Magnet. Change `usualMovement` in your `button.tsx`, and import the movement from `touchmade/press-movements/jelly`.
- **`gliding-list`:** rows glide to their new place when one is added, removed or moved.
- **`entrance-group` and `entrance-words`:** parts or words appear one after another when you reach them.
- **`glass-drop`:** a clear drop in front of the tabs. Pass it to a tab bar or tabs with `drop`.
- **`skeleton-group`:** one light over all loading plates, and the content fades in.
- **`crossed-out-text`:** a line runs through a finished task.
- **Icons one by one:** `touchmade/icons/bell` brings only that icon. Nine of them can move, such as `touchmade/moving-icons/bell`.

### Better in the components you know

- **Turning medal:** with `spins` it turns slowly without end, and a new metal pours over the old one.
- **Checkbox:** the check is drawn line by line.
- **Slider:** it gives way a little past its end, and springs back.
- **Swipe action:** it takes any content, answers a quick flick, and can press one action with a full pull.
- **Toast:** in a sheet it always stands at the bottom, where it covers neither the title nor the buttons, and it keeps its time when a dialog opens.

## 4.1.0

12 new components, and nothing to change in your app.

### New components

- For choosing: repeat picker, guest picker, size guide
- For events: add to calendar
- For files and reviews: download list, rate app
- For accounts: account switcher, signed-in devices
- For shops: pay in parts, return items
- For sport: match score, tournament bracket

### New in the components you know

- **Social button:** `glow` changes the light around a button that waits with the effect `edge` or `voice`: how strong it is, how softly it fades and how far it reaches. `glow="none"` turns it off
- **Select:** the chosen label follows its item when the words of the item change
- **File upload:** with `disabled`, Remove and Try again on the files are off too

## 4.0.1

Some components crashed on iPhone and Android and worked in the browser. They used `toSorted`, a function that the engine of phone apps doesn't have. If you use one of these from 4.0.0, take its new files:

`address-search`, `ball-scene`, `bubble-choice`, `coupon-wallet`, `date-picker`, `dot-globe`, `falling-letters-scene`, `file-browser`, `flashcards`, `highlight-text`, `hundred-squares`, `inbox-screen`, `money-flow`, `multi-select`, `phone-field`, `places-map`, `ranked-list`, `review-summary`, `text-editors`, `theme-scenes`, `time-picker`, `two-factor-screen` and `weekly-hours`.

```bash
npx touchmade@latest add places-map --diff
npx touchmade@latest add places-map --overwrite
```

The first command shows what changes, and the second takes the new files. That also replaces the lines you changed yourself, so commit first.

Five everyday controls work better too. What you wrote with them stays the same:

- **Combobox:** the field shows the choice of your app, also when the app clears it or refuses a new one.
- **Date picker:** the range layouts take a saved range with `range`, or `defaultRange` for the start.
- **Select, Combobox and Native select:** a label made of several parts, such as `Pack of {size}`, is shown and read out as a whole.
- **Checkbox:** it reacts to a finger on 44 × 44 points and looks the same.
- **Toast:** the `Toaster` of your app shows its toasts in front of an open sheet, dialog, alert dialog or command dialog. You no longer need a second one inside them.

Take `toast` and your dialogs and sheets together, whichever of them you update. They share a file, and a mix of old and new ones doesn't build.

## 4.0.0

67 new components, new layouts for others such as the breadcrumb and the filter bar, and one command that copies as many components as you name. Most components keep their names and props. The 13 with a new layout that don't are listed below, with what to write instead.

### How to update

Nothing in your app changes until you ask for it. Commit first, so that `git diff` shows you everything the commands do.

**1. Move your files.** In version 3 every file lay directly in `components/ui`. Now they lie in folders, such as `buttons` and `charts`. Run this once in your app:

```bash
npx touchmade@latest move
```

It moves the files of Touchmade into their folders, with every line you changed, and corrects the imports that lead to them in your whole app. Your own files stay where they are, and a version you made for one platform, such as `button.ios.tsx`, moves along with its component. It lists every file it changed. At the end it names the imports it found that still lead to an old place, for you to do by hand. Then start your app and run its type check: they also find a path that the command can't read, such as one put together in code. If a file is locked, or there twice, it says so and changes nothing. Was it interrupted? Run it again, and it finishes.

**2. Take the new version.** Name the components you use:

```bash
npx touchmade@latest add button switch
```

Files that differ from this version stay as they are, and the command lists them. Add `--diff` to see the lines, and `--overwrite` to take the new files. That also replaces the lines you changed yourself, and your commit still has them.

Take the new files of all your components together. They share files such as `design.ts`, and a mix of old and new ones can fail the type check or stop on the screen: an old `toggle.tsx` looks for `useIsRightToLeft` in `moving-marker.tsx`, and it now lies in `use-right-to-left.ts`.

### What breaks for everybody

| In 3.0.0                                    | In 4.0.0                                                                                  |
| ------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `<Avatar drawing="characters">`             | `drawing="people"`, which is also the default                                             |
| Toast `variant="gray"`                      | `variant="quiet"`                                                                         |
| Toast `variant="brand"`                     | `variant="accent"`                                                                        |
| `design.motion.entrance` always had a value | It is `null` until your app chooses one                                                   |
| A `Design` object built by hand             | Use `createDesign`, or add `people`, `emptyControl`, `chosenControl` and `destructiveInk` |
| A complete `WordsOfControls` object         | Use `createLanguage` with the words you translate, or add the new groups and words        |
| The translated word `breadcrumb.more`       | `breadcrumb.earlierPages(count)`, a function that returns the words                       |
| `LICENSE-libphonenumber.txt` in the package | `licenses/libphonenumber.txt`                                                             |
| `<sharedHeadingLevel.Provider>`             | `<SharedHeadingLevel value={level}>`                                                      |
| `<sharedMarkedRow.Provider>`                | `<SharedMarkedRow value={rowId}>`                                                         |
| `<sharedScenePages.Provider>`               | `<SharedScenePages value={pages}>`                                                        |
| `sharedToggleFill`                          | `SharedToggleFillContext`                                                                 |
| Other exported `shared…` contexts           | The same name with a capital `S`, or with `Context` at its end where a type has that name |

If you keep a complete `WordsOfControls` object, these groups you already have need new words too: `button.yes`, `button.no`, `button.tryAgain`, `confirmSlider.pressAgain`, `audioPlayer.volume`, `audioPlayer.mute`, `audioPlayer.unmute`, `videoPlayer.play` and `profileScreen.openPicture`.

These types are gone together with what they described: `PageHeaderLayout`, `SectionHeaderLayout`, `SectionHeaderSearch`, `SectionHeaderTab`, `ActivityFeedLayout` and `ContentDividerVariant`. `SectionHeaderAction` has no `id` and no `variant` any more. `readStoreButtonPalette` of the app store buttons has no `design` argument any more.

### New names, and parts that did nothing

Only for components you update. After you add one under its new name, delete the file with the old name. The profile header also has a new layout, described in the next table.

| In 3.0.0                                                                                           | In 4.0.0                                                                |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `CardHeader` from `card-header`                                                                    | `ProfileHeader` from `profile-header`. `CardHeader` from `card` stays   |
| `BadgeGroup` from `badge-group`                                                                    | `BadgeLink` from `badge-link`                                           |
| `AlertDialogPortal`, `ContextMenuPortal`, `DropdownMenuPortal`, `MenubarPortal`, `SheetPortal`     | Remove them and keep what is inside. It looks and works the same        |
| Sidebar `layout="sectionDividers"` or `layout="sectionSubheadings"`                                | Remove it, both looked like `layout="simple"`, which is the default     |
| `showOnHover` on `SidebarMenuAction`                                                               | `inRow`, because it always decided the place and never waited for hover |
| The files `back-order.ts`, `change-line.tsx` and `use-still-rows.ts`, copied with other components | `back-button-stack.ts`, `moved-notice.tsx` and `use-moved-row-guard.ts` |

### One way to change a word

Every component takes its own words through `words`, and you write only the ones you want to change. `label`, `title` and `placeholder` still name the component itself.

```tsx
// 3.0.0
<ShowMore moreLabel="Weiterlesen" lessLabel="Weniger" />
// 4.0.0
<ShowMore words={{ showMore: 'Weiterlesen', showLess: 'Weniger' }} />
```

- `labels` is now `words` in: address search, approval card, breath pacer, calendar, camera capture, comment thread, coupon field, date picker, day agenda, document viewer, editable text, event calendar, file browser, habit garden, image cropper, image picker, image viewer, map stops, multi select, order summary, project timeline, run splits, saved cards, text editors, time picker, wheel picker.
- The types follow, so `DatePickerLabels` is now `DatePickerWords`.
- The date picker, image viewer and wheel picker work without any words. They speak English, or the language of your app.
- A few words are a function now, because they hold a number or a name. The type check shows you which.

<details>
<summary>The separate props of 3.0.0, and the word that each one is now</summary>

| Component          | Prop → word                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Audio player       | `playLabel` → `play`, `pauseLabel` → `pause`, `positionLabel` → `positionInRecording`, `previousLabel` → `previous`, `nextLabel` → `next`, `chaptersLabel` → `chapters`, `scrubHint` → `scrubHint`, `finerLabel` → `finer`, `skipBackLabel` → `skipBackBy`, `skipForwardLabel` → `skipForwardBy`, `speedLabel` → `speedNow`                                                                                                                                                                                         |
| Bill splitter      | `evenLabel` → `even`, `borderLabel` → `moveMoneyBetween`                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Body map           | `showBackLabel` → `showBack`, `showFrontLabel` → `showFront`, `leftLabel` → `leftLetter`, `rightLabel` → `rightLetter`, `areaLabels` → `areaName`                                                                                                                                                                                                                                                                                                                                                                   |
| Breath pacer       | `startLabel` → `start`, `pauseLabel` → `pause`, `phaseLabels` → `in`, `holdFull`, `out` and `holdEmpty`                                                                                                                                                                                                                                                                                                                                                                                                             |
| Button             | `loadingLabel` → `loading`, `doneLabel` → `finished`, `failedLabel` → `failed`, `describeUnread` → `unread`                                                                                                                                                                                                                                                                                                                                                                                                         |
| Candle timer       | `lightLabel` → `light`, `blowOutLabel` → `blowOut`, `finishedLabel` → `burnedDown`, `describeTimeLeft` → `minutesLeft` and `lessThanAMinuteLeft`                                                                                                                                                                                                                                                                                                                                                                    |
| Card wallet        | `putBackLabel` → `putBack`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Cascade picker     | `searchLabel` → `search`, `emptyLabel` → `nothingFound`, `loadingLabel` → `loading`, `failedLabel` → `listFailed`, `retryLabel` → `tryAgain`                                                                                                                                                                                                                                                                                                                                                                        |
| Chat input         | `attachLabel` → `attachFile`, `sendLabel` → `send`, `stopLabel` → `stop`, `removeLabel` → `removeFile`                                                                                                                                                                                                                                                                                                                                                                                                              |
| Code scanner       | `searchingLabel` → `searching`, `foundLabel` → `found`, `invalidLabel` → `invalid`, `torchLabel` → `light`, `typeLabel` → `typeCode`                                                                                                                                                                                                                                                                                                                                                                                |
| Combobox           | `openLabel` → `showChoices`, `clearLabel` → `clearChoice`, `removeLabel` → `removeChoice`                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Confidence text    | `likelyLabel` → `fairlySure`, `unsureLabel` → `lessSure`, `guessLabel` → `aGuess`, `checkLabel` → `check`, `filterLabel` → `dimWhatIsSure`                                                                                                                                                                                                                                                                                                                                                                          |
| Copy button        | `copiedLabel` → `copied`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Countdown          | `labels` → `days`, `hours`, `minutes`, `seconds`, `shortDays`, `shortHours`, `shortMinutes` and `shortSeconds`, `describeTimeLeft` → `countDays`, `countHours`, `countMinutes`, `timeLeft`, `lastMinute` and `timeIsUp`                                                                                                                                                                                                                                                                                             |
| Day ring           | `startLabel` → `from`, `endLabel` → `to`                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Detail list        | `emptyLabel` → `notSet`, `copyLabel` → `copy`, `copiedLabel` → `copied`                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Developing photo   | `shakeLabel` → `shake`, `developedLabel` → `developed`, `failedLabel` → `failed`, `retryLabel` → `tryAgain`, `describeDeveloping` → `developing`                                                                                                                                                                                                                                                                                                                                                                    |
| Dictation button   | `stopLabel` → `stopDictating`, `listeningLabel` → `listening`                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Double tap like    | `likeLabel` → `like`, `unlikeLabel` → `unlike`                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Emoji picker       | `searchLabel` → `searchEmoji`, `emptyLabel` → `noEmojiFound`, `skinToneLabel` → `skinTone`, `groupLabels` → `smileys` and the other groups, `skinToneLabels` → one word for each tone                                                                                                                                                                                                                                                                                                                               |
| Envelope           | `closeLabel` → `putBack`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Expanding card     | `closeLabel` → `close`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Feature tour       | `nextLabel` → `next`, `backLabel` → `back`, `skipLabel` → `skip`, `doneLabel` → `done`, `describeProgress` → `progress`                                                                                                                                                                                                                                                                                                                                                                                             |
| File upload        | `removeLabel` → `removeFile`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Flip card          | `turnLabel` → `showBack`, `turnBackLabel` → `showFront`                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Floor plan         | `chosenLabel` → `chosen`, `busyLabel` → `busy`, `closedLabel` → `closed`, `formatLight` → `light`                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Funnel chart       | `ofFirstLabel` → `ofEveryone`, `ofBeforeLabel` → `ofStepBefore`, `lostLabel` → `leftBeforeThis`, `biggestDropLabel` → `biggestDrop`                                                                                                                                                                                                                                                                                                                                                                                 |
| Habit garden       | `formatDays` → `days`, `formatMissedDays` → `missedDays`, `stageLabels` → `seed`, `sprout`, `leaf`, `bud` and `flower`                                                                                                                                                                                                                                                                                                                                                                                              |
| Heat map           | `missingLabel` → `noData`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Journey line       | `passedLabel` → `passed`, `delayLabel` → `delay`, `nextLabel` → `next`, `arrivedLabel` → `arrived`, `skippedLabel` → `skipped`                                                                                                                                                                                                                                                                                                                                                                                      |
| Kanban board       | `hint` → `keyboardHint` and `touchHint`, `fullLabel` → `fullColumn`, `emptyLabel` → `emptyColumn`, `moveUpLabel` → `moveUp`, `moveDownLabel` → `moveDown`, `moveToLabel` → `moveToColumn`, `moveCardLabel` → `moveCard`, `cancelLabel` → `cancel`, `describeMove` → `cardPlace`, `cardPickedUp`, `cardMoved`, `cardPutDown` and `cardReturned`                                                                                                                                                                      |
| Keyboard form      | `previousLabel` → `previousField`, `nextLabel` → `nextField`, `doneLabel` → `done`                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Leaderboard        | `ownLabel` → `you`, `describePlayer` → `player`, `playerWhoWentUp` and `playerWhoWentDown`                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Lesson path        | `startLabel` → `start`, `describeStep` → `doneStep`, `nextStep` and `lockedStep`                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Link preview       | `removeLabel` → `removePreview`, `loadingLabel` → `loadingPreview`                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| List footer        | `moreLabel` → `loadMore`, `loadingLabel` → `loadingMore`, `errorMessage` → `loadingFailed`, `retryLabel` → `tryAgain`, `endMessage` → `endReached`                                                                                                                                                                                                                                                                                                                                                                  |
| Live pill          | `detailsLabel` → `details`, `progressLabel` → `progress`                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Lyrics             | `followLabel` → `backToSong`, `breakLabel` → `musicWithoutWords`                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Markdown           | `copyLabel` → `copyCode`, `copiedLabel` → `copied`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Memory shelf       | `pauseAllLabel` → `pauseAll`, `resumeAllLabel` → `resumeAll`, `wordsLabel` → `rememberedField`, `saveLabel` → `save`, `closeLabel` → `close`, `pauseLabel` → `pause`, `resumeLabel` → `resume`, `removeLabel` → `remove`, `removedLabel` → `removed`, `undoLabel` → `undo`, `pausedLabel` → `paused`, `newLabel` → `newMemory`, `emptyLabel` → `nothingRemembered`, `unsavedLabel` → `unsaved`, `changedLabel` → `changedTo`, `discardLabel` → `discard`                                                            |
| Mention input      | `peopleLabel` → `people`, `sendLabel` → `send`                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Mini player        | `panelLabel` → `lyrics`, `openLabel` → `openPlayer`, `closeLabel` → `closePlayer`, `playLabel` → `play`, `pauseLabel` → `pause`, `nextLabel` → `next`                                                                                                                                                                                                                                                                                                                                                               |
| Notification stack | `showLessLabel` → `showLess`, `clearLabel` → `clearAll`, `removeLabel` → `remove`, `countLabel` → `countNotifications`                                                                                                                                                                                                                                                                                                                                                                                              |
| Number field       | `decreaseLabel` → `decrease`, `increaseLabel` → `increase`, `minLabel` → `lowest`, `maxLabel` → `highest`                                                                                                                                                                                                                                                                                                                                                                                                           |
| Number keypad      | `decimalLabel` → `decimalSign`, `deleteLabel` → `delete`, `clearLabel` → `deleteEverything`                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Offline outbox     | `offlineLabel` → `offline`, `sendingLabel` → `sending`, `waitingLabel` → `waiting`, `sentLabel` → `sent`, `failedLabel` → `notSent`, `retryLabel` → `tryAgain`, `removeLabel` → `remove`, `emptyLabel` → `nothingToSend`, `waitingCountLabel` → `waitingCount`, `failedCountLabel` → `notSentCount`, `allSentLabel` → `allSent`                                                                                                                                                                                     |
| Password field     | `strengthLabel` → `strength`, `showLabel` → `showPassword`, `hideLabel` → `hidePassword`, `capsLockLabel` → `capsLockOn`, `metLabel` → `ruleMet`, `notMetLabel` → `ruleNotMet`, `strengthLabels` → `weak`, `fair`, `good` and `strong`                                                                                                                                                                                                                                                                              |
| Peek               | `hiddenLabel` → `hidden`, `revealLabel` → `reveal`, `hideLabel` → `hide`                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Permission preview | `seesLabel` → `sees`, `neverSeesLabel` → `neverSees`, `precisionLabel` → `precision`, `approximateLabel` → `approximate`, `exactLabel` → `exact`, `approximateCaption` → `approximateCaption`, `exactCaption` → `exactCaption`, `frameLabel` → `inFrame`, `outsideLabel` → `outsideFrame`, `countLabel` → `notificationsInADay`, `continueLabel` → `continue`, `declineLabel` → `notNow`, `hiddenLabel` → `othersHidden`                                                                                            |
| Phone field        | `countryLabel` → `country`, `searchLabel` → `searchCountries`, `emptyLabel` → `noCountryFound`, `closeLabel` → `closeList`                                                                                                                                                                                                                                                                                                                                                                                          |
| Photo grid         | `chooseLabel` → `choose`, `doneLabel` → `done`, `largerLabel` → `largerPhotos`, `smallerLabel` → `smallerPhotos`, `emptyLabel` → `noPhotos`, `formatCount` → `chosenCount`, `chooseDayLabel` → `chooseDay`                                                                                                                                                                                                                                                                                                          |
| Photo pile         | `openLabel` → `opensPhoto`, `closeLabel` → `putsPhotoBack`                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Pill pack          | `dueLabel` → `dueNow`, `missedLabel` → `missed`, `waitingLabel` → `notYetDue`, `takenLabel` → `taken`, `putBackLabel` → `putBack`                                                                                                                                                                                                                                                                                                                                                                                   |
| Plan comparison    | `differencesLabel` → `onlyDifferences`, `includedLabel` → `included`, `missingLabel` → `notIncluded`                                                                                                                                                                                                                                                                                                                                                                                                                |
| Poll               | `voteLabel` → `vote`, `changeLabel` → `changeVote`, `closedLabel` → `closed`, `formatVotes` → `votes`, `describeResult` → `describeResult`, `formatTimeLeft` → `daysLeft`, `hoursLeft`, `minutesLeft` and `secondsLeft`                                                                                                                                                                                                                                                                                             |
| Price range        | `lowestLabel` → `lowestPrice`, `highestLabel` → `highestPrice`                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Price tug          | `yourLabel` → `yourOffer`, `theirLabel` → `theirAsk`, `likelyLabel` → `likely`                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Radio tuner        | `betweenLabel` → `betweenStations`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Rating stars       | `describeValue` → `starsGiven`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Reaction picker    | `reactLabel` → `react`, `moreLabel` → `moreReactions`, `mineLabel` → `yours`                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Receipt printer    | `tearLabel` → `tearOff`, `tornLabel` → `tornOff`, `printingLabel` → `printing`                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Reorder list       | `moveUpLabel` → `moveUp`, `moveDownLabel` → `moveDown`, `describeMove` → `describeMove`                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Reply actions      | `copyLabel` → `copy`, `copiedLabel` → `copied`, `retryLabel` → `tryAgain`, `shareLabel` → `share`, `goodLabel` → `goodAnswer`, `badLabel` → `badAnswer`, `reasonsLabel` → `whatWasWrong`, `thanksLabel` → `thanks`, `closeLabel` → `close`                                                                                                                                                                                                                                                                          |
| Scratch card       | `revealLabel` → `reveal`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Screen frame       | `backLabel` → `back`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Search bar         | `cancelLabel` → `cancel`, `clearLabel` → `clearSearch`, `busyLabel` → `searching`                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Seat map           | `stageLabel` → `stage`, `freeLabel` → `free`, `takenLabel` → `taken`, `chosenLabel` → `chosen`, `legroomLabel` → `extraLegroom`, `wheelchairLabel` → `wheelchairPlace`, `closerLabel` → `closer`, `wholeLabel` → `wholeRoom`, `fullLabel` → `noMoreSeats`, `noRoomLabel` → `noRoomTogether`, `rowLabel` → `rowName`, `seatLabel` → `seatName`                                                                                                                                                                       |
| Section list       | `indexLabel` → `letters`, `refreshingLabel` → `refreshing`                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Selection bar      | `formatCount` → `selected`, `clearLabel` → `clearSelection`                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Shape loader       | `doneLabel` → `finished`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Share sheet        | `sendingLabel` → `sending`, `sentLabel` → `sent`, `doneLabel` → `finished`, `failedLabel` → `tryAgain`, `copyLabel` → `copy`, `copiedLabel` → `copied`, `formatSent` → `sentTo`                                                                                                                                                                                                                                                                                                                                     |
| Sheet content      | `handleLabel` → `sheetHeight`, `closeLabel` → `close`                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Show more          | `moreLabel` → `showMore`, `lessLabel` → `showLess`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Signature pad      | `undoLabel` → `undo`, `clearLabel` → `clear`, `signedLabel` → `signed`, `unsignedLabel` → `notSigned`                                                                                                                                                                                                                                                                                                                                                                                                               |
| Social button      | `doneLabel` → `finished`, `failedLabel` → `failed`, `loadingLabel` → `loading`                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Sort deck          | `undoLabel` → `undo`, `countLabel` → `cardsLeft`                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Source peek        | `openLabel` → `open`, `closeLabel` → `close`, `previousLabel` → `previousSource`, `nextLabel` → `nextSource`, `sourceLabel` → `sourceNumber`                                                                                                                                                                                                                                                                                                                                                                        |
| Split button       | `menuLabel` → `moreOptions`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Sticker peel       | `sheetLabel` → `stickerSheet`, `hint` → `howToPlace`, `placeLabels` → `placeTopLeft`, `placeTop` and the other seven places, `placedLabel` → `stickerOnPage`, `returnedLabel` → `stickerBackOnSheet`, `putLabel` → `putOnPage`, `takeOffLabel` → `putBackOnSheet`                                                                                                                                                                                                                                                   |
| Story viewer       | `closeLabel` → `close`, `pauseLabel` → `pause`, `playLabel` → `play`, `earlierLabel` → `previousSlide`, `laterLabel` → `nextSlide`, `formatPlace` → `slidePlace`                                                                                                                                                                                                                                                                                                                                                    |
| Story viewer rings | `newLabel` → `newStory`, `seenLabel` → `seenStory`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Streak map         | `formatSummary` → `activeDays`, `lessLabel` → `lessActivity`, `moreLabel` → `moreActivity`                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Sun path           | `sunriseLabel` → `sunrise`, `sunsetLabel` → `sunset`                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Swipe reply        | `closeLabel` → `stopReplying`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Tab bar            | `describeUnread` → `unread`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Tabs               | `describeUnread` → `unread`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Tags input         | `doubleMessage` → `alreadyOnList`, `limitMessage` → `listIsFull`, `removeLabel` → `removeTag`                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Tear ticket        | `stampLabel` → `used`, `tearLabel` → `tearOffStub`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Theme toggle       | `lightLabel` → `lightThemeIsOn`, `darkLabel` → `darkThemeIsOn`                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Thinking trail     | `workingLabel` → `working`, `waitingLabel` → `waiting`, `failedLabel` → `failed`                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Thumb menu         | `menuLabel` → `actions`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Time zone ribbon   | `sharedLabel` → `everyoneAtWork`, `previousDayLabel` → `dayBefore`, `nextDayLabel` → `nextDay`, `morningLabel` → `morning`, `afternoonLabel` → `afternoon`                                                                                                                                                                                                                                                                                                                                                          |
| Toast              | `closeLabel` → `close`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Trend line         | `upLabel` → `up`, `downLabel` → `down`, `flatLabel` → `unchanged`                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Typing dots        | `describe` → `oneIsWriting`, `twoAreWriting`, `twoAndOneOtherAreWriting` and `twoAndOthersAreWriting`                                                                                                                                                                                                                                                                                                                                                                                                               |
| Undo button        | `undoLabel` → `undo`, `doneLabel` → `jobDone`, `undoneLabel` → `undone`, `startedLabel` → `secondsToUndo`                                                                                                                                                                                                                                                                                                                                                                                                           |
| Video feed         | `playLabel` → `play`, `pauseLabel` → `pause`, `progressLabel` → `positionInClip`, `earlierLabel` → `clipBefore`, `laterLabel` → `nextClip`                                                                                                                                                                                                                                                                                                                                                                          |
| Voice drawing      | `idleLabel` → `tapToTalk`, `listeningLabel` → `listening`, `thinkingLabel` → `thinking`, `speakingLabel` → `speaking`, `stopLabel` → `stopTalking`                                                                                                                                                                                                                                                                                                                                                                  |
| Voice note         | `recordLabel` → `record`, `stopLabel` → `stopRecording`, `cancelLabel` → `cancelRecording`, `sendLabel` → `send`, `deleteLabel` → `deleteNote`, `playLabel` → `play`, `pauseLabel` → `pause`, `positionLabel` → `positionInNote`, `trimStartLabel` → `trimStart`, `trimEndLabel` → `trimEnd`, `holdHint` → `holdHint`, `slideHint` → `slideHint`, `releaseHint` → `releaseHint`, `tooShortHint` → `tooShortHint`, `recordingLabel` → `recording`, `cancelledLabel` → `recordingCancelled`, `sentLabel` → `noteSent` |
| Wave progress      | `pausedLabel` → `paused`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Week strip         | `previousLabel` → `previousWeek`, `nextLabel` → `nextWeek`, `todayLabel` → `today`, `formatMarks` → `marked`                                                                                                                                                                                                                                                                                                                                                                                                        |

</details>

### One name for finishing, removing and waiting

| Component                                             | In 3.0.0  | In 4.0.0   |
| ----------------------------------------------------- | --------- | ---------- |
| Countdown, poll, typewriter, streaming text, confetti | `onEnd`   | `onFinish` |
| Tag                                                   | `onClose` | `onRemove` |
| `ReplyQuote` of swipe reply                           | `onClose` | `onRemove` |
| Link preview                                          | `loading` | `busy`     |

`onEnd` of the call screen stays, because it means hanging up.

### What breaks in the components with a new layout

Nothing here concerns you if you don't use the component, or if you keep the file you already copied.

| Component             | In 3.0.0                                                                 | In 4.0.0                                                                               |
| --------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| Breadcrumb            | `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbPage` as children         | `crumbs`, a list                                                                       |
|                       | `onPress` on `BreadcrumbLink`                                            | `onCrumbPress`                                                                         |
|                       | `BreadcrumbSeparator`, `BreadcrumbEllipsis`, `variant`, `divider`        | Remove them, `Breadcrumb` draws it all                                                 |
| Separator             | `ContentDivider`                                                         | `JumpSeparator`, or `Marker` for plain words                                           |
| Profile header        | `badgeLabel`                                                             | `states`, with `value` or `defaultValue`                                               |
|                       | `primaryLabel`, `onPrimaryPress`                                         | `nextLabel` on a state, and `onValueChange`                                            |
|                       | `secondaryLabel`, `onSecondaryPress`, `menuActions`, `onMenuActionPress` | `actions`, each with its own `onPress`                                                 |
|                       | `overflowLabel`                                                          | The word `profileHeader.moreActions`                                                   |
|                       | `picture`                                                                | An `Avatar` beside it                                                                  |
| Section header        | `actions`                                                                | `action`, one with `label`, `icon` and `onPress`                                       |
|                       | `search`                                                                 | `searchHint`, `searchText`, `onSearchTextChange`                                       |
|                       | `tabs`                                                                   | `Tabs` below the header                                                                |
|                       | `requiredMark`                                                           | `Label` or `Field`                                                                     |
|                       | `layout`                                                                 | Remove it                                                                              |
| Section footer        | `SectionFooter.Root`, `SectionFooter.Actions`                            | `SectionFooter` with `changes`, `onUndo` and `onSave`. For other buttons, `CardFooter` |
| Page header           | `picture={{ imageAddress, imageLabel, fallbackLetters }}`                | `picture={<Image />}`, or any element                                                  |
|                       | `layout`                                                                 | Remove it, the width of the page decides                                               |
| Inline call to action | `primaryLabel`, `onPrimaryPress`                                         | `actionLabel`, `onAction`, and `doneLabel` for what it says afterwards                 |
|                       | `secondaryLabel`, `onSecondaryPress`                                     | `words.notNow`, `onClose`                                                              |
|                       | `imageLabel`                                                             | `icon`, or a picture as children                                                       |
|                       | `fieldLabel`, `placeholder`, `submitLabel`, `confirmation`, `onSubmit`   | A `TextField` as children, then `actionLabel`, `doneLabel` and `onAction`              |
|                       | `planName`, `priceLine`, `cardLine`, `fileName`                          | The components `plan-comparison`, `saved-cards` and `order-summary`                    |
|                       | `layout`                                                                 | Remove it                                                                              |
| Activity feed         | `ActivityFeedItem` as children                                           | `items`, a list. Each has a `title` and `changes`                                      |
|                       | `personName`, `action`, `timeLabel`, `unread` of an item                 | The same names, on each entry of `changes`                                             |
|                       | `message`, `unreadLabel` of an item                                      | `note` of a change, and the word `activityFeed.unread`                                 |
|                       | `fileName`, `fileKind` of an item                                        | `content`, with an `Attachment` and a `FileIcon`                                       |
|                       | `layout`, `showConnector`                                                | Remove them                                                                            |
| Filter bar            | `FilterBar.Root`, `FilterBar.Period`, `FilterBar.Menu`                   | `FilterBar` with `subject`, `filters`, `value` and `onValueChange`                     |
|                       | `FilterBar.Clause`                                                       | `FilterClause`                                                                         |
|                       | `FilterBar.Date`                                                         | The component `date-picker`                                                            |
|                       | `FilterBar.Content`, `FilterBar.Actions`                                 | A `View`                                                                               |
| Message               | `MessageComposer`                                                        | `ChatInput`                                                                            |
|                       | `fieldLabel`, `secondaryLabel`, `onSecondaryPress` of it                 | `label`, `words.attachFile`, `onAttach`                                                |
|                       | `layout` of it                                                           | Remove it, the field grows by itself                                                   |
| Image picker          | `labels.sampleUrl`, `labels.photoLabel`                                  | `source`, `label`                                                                      |
|                       | `nextQuarterTurn`, and the labels for cropping and turning               | The component `image-cropper`                                                          |
|                       | Labels for exposure, highlights and shadows                              | `words.light`                                                                          |
|                       | The label for saturation                                                 | `words.color`                                                                          |
|                       | Labels for temperature and tint                                          | `words.warmth`                                                                         |
|                       | Fill, fit and tile                                                       | Gone, there is nothing in their place                                                  |
| Gradient picker       | `copy`                                                                   | `words`                                                                                |
|                       | `defaultKind="linear"` or `"radial"`                                     | `shape: 'straight'` or `'round'` in `defaultValue`                                     |
|                       | `canDropStop`                                                            | Remove it, two colors always stay                                                      |
|                       | No list of colors                                                        | `colors` is required                                                                   |
| Color picker          | `layout` and `size` of the swatches                                      | Remove them                                                                            |

### Lines, focus and red words are easier to see

The lines of fields and empty checkboxes were so pale that many people couldn't see them. These colors of the design are new or darker:

| What you see                                     | Color of the design   | Light, before → now          | Dark, before → now           |
| ------------------------------------------------ | --------------------- | ---------------------------- | ---------------------------- |
| The line of a field                              | `input`               | `#e5e5e5` → `#87878c`        | `#3f3f46` → `#74747d`        |
| An empty checkbox or radio, a switch that is off | `emptyControl`, new   | `#c8c8cd` → `#87878c`        | `#52525b` → `#74747d`        |
| The ring around what you reach with the keyboard | `focusRing`           | Pale, 3 px → `#52525b`, 2 px | Pale, 3 px → `#d4d4d8`, 2 px |
| Red words on the page                            | `destructiveInk`, new | `#dc2626` → `#c92020`        | `#dc2626` → `#f26464`        |

`chosenControl` is new too. It colors a chosen radio, a switch that is on, and the edges of a checked box and of a slider's handle. It is your `primary`, and a little darker or lighter when a pale or dark `brand` couldn't be seen.

Did you choose colors of your own in `createDesign`? This is what they do now:

| You set       | What happens                                                                                                                              |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `input`       | It still colors the lines of fields, and now also the line of a marked row in a list. Chips, days and dividers that used it take `border` |
| `ring`        | It also colors every focus ring. A pale one makes the rings pale, so set `focusRing` as well                                              |
| `focusRing`   | It also colors the line of a field somebody types in. The ring is solid in the kit. A see-through color of yours stays see-through        |
| `switchTrack` | It also colors empty checkboxes and radios, as before                                                                                     |
| `primary`     | It stays exactly as it is on every control, also when it is pale                                                                          |
| `destructive` | It also colors the red words, as before                                                                                                   |

In a browser the kit now draws this ring around everything the keyboard reaches, also around parts of your own page. Any style of yours wins over it.

### What looks or behaves differently without a change in your code

- People without a photo are drawn in a new, softer way. For another look, copy `people-cut` or `people-ink` and write `createDesign({ people: cutPeople })`
- An avatar no longer moves in, unless your design sets an entrance
- Buttons and toasts move like liquid, and several toasts lie in a pile. `createDesign({ motion: { selection: 'classic' } })` brings the earlier movement back
- A disabled button lies flat
- All flags and file icons are new drawings, and so are the logos of Zoom and Google Play
- Command menu, metric and rating badge have a new look and the same names
- Empty, offline, failed and finished screens stand in the middle, with their buttons at the bottom
- A confirm slider also takes two presses, and it asks before the second one
- A wrong field keeps its red line and also shows the ring while somebody types in it
- When signing in or signing up fails, the message stands under the last field and is shorter. No button moves
- A command menu is a little taller, because its rows have air to the edge
- When your app stops passing a value, a component goes back to its own last value, not to the last one you passed

### Fourteen components with a design of their own

They are drawn new, by ourselves. Your code stays as it is, apart from the words in the tables above.

**Activity gauge**

- Every ring starts beside its own name and amount, and a full ring is three quarters of a circle
- The list below is gone, so the gauge is lower. With long names it is wider than its rings, and where there is no room for that, a name ends in dots

**App store buttons**

- They are close to the badges of the stores, and stay black or white with their own corners in every design, also in dark
- `eyebrow` and `storeName` can be left out, and the button then says what the store writes on its badge. A name that is too long for its place goes on in a second line

**Badge link**

- It is one label in two parts, a filled start and an open rest. Long words take a second line
- The arrow is only there with `onPress`

**Date picker**

- A small calendar leaf in the field names the weekday, and a screen reader says it too. A range is two leaves on one line
- In a narrow place the time stands below the day, so neither is cut off
- `presetCaption` and `noPreset` are only heard, because the chosen preset shows its own mark

**Empty**

- `variant="icon"` draws the open place of the first row around your icon
- The dashed frame around everything is gone. `borderWidth`, `borderStyle` and `borderColor` in `style` bring one back

**Featured icon**

- The plate is round except at the corner towards its words. Its sizes stay the same

**File upload**

- The line under a file shows how far it has arrived, and is read out as progress
- The place to add a file is a row, no longer a dashed box
- Long file names take two lines, and a long reason for a failure wraps

**Header navigation**

- The current link and the smaller links below it are one sheet, and the header has less room around its content
- The menu opens at its button without darkening the page, and the arrow keys walk through it. It is the panel of the other menus, so `touchmade add header-navigation` copies more files
- `closeMenuLabel` is now the name of the menu button while the menu is open

**Pagination**

- Pages stand on a line, close together, and its ink runs as far as the person has come. Dots and segments before the current page are ink too
- In a row that you build yourself, `passed` on `PaginationLink` and `PaginationEllipsis` runs the ink under the pages before the current one. Without it only the current page has ink
- In the button group the current page is gray on ink instead of black. `PaginationAdvanced` goes on in a second row and shows only arrows on a phone

**Sidebar**

- The open page has an ink mark at the edge of the column, however deep it lies. Rows reach from edge to edge, and pages that aren't open are gray
- `SidebarContent`, `SidebarGroup` and `SidebarMenu` no longer have room at their sides, and there is none between rows. Your own content in them needs `paddingHorizontal: 16`
- A long name ends in dots before its badge or its button. A badge is a plain number without a frame
- Folded to its signs, it hides the badges and buttons of its rows, because they covered the signs
- From right to left, a sidebar on a phone opens on the side where it stands on a wide screen

**Social button**

- The logo has its own place at the start and the words begin beside it, so buttons under each other line up. In a wide button the words are no longer in the middle
- A button that is done shows the check in the place of the logo, and its words stay
- The Google and Microsoft logos keep their own colors in every `variant`, as both companies ask. `variant="gray"` is now a gray plate with a black or white logo, no longer a gray logo
- The Apple button follows Apple's rules for sign-in buttons. It is only black and white, whatever `foreground` your app has, and white in `variant="color"` and `"gray"`. Its words are 43% of its height, so they are larger than on the other buttons, and with words it is at least 140 wide. The two new colors in `design.ts` are `applePlate` and `appleInk`
- A button without a `label` is a square everywhere, also inside a column

**Table**

- A strong line opens the rows and a double line closes the total. Rows are taller, and headings are gray
- Rows of a `default` table have no lines between them. `variant="divided"` brings them back
- A selected row has a mark at its start, so it looks different from a striped one
- A `TableCaption` stays in place while a wide table scrolls. There is no scroll bar under the rows, the column that is cut off at the edge shows that there is more

**Tabs**

- The open tab is open towards its page, and `border` is one line that climbs over it. Every tab is as high as a button
- Tabs in a row stay on one line. When they need more room they scroll, and the open one comes into view. `flexWrap` in the `style` of `TabsList` no longer makes a second row
- The words of `line`, `underline` and `minimal` tabs start where the page starts, and these tabs no longer grow by themselves. `style={{ flex: 1 }}` on each `TabsTrigger` fills the row

**Utility buttons**

- They are gray and turn black, with a line around them, under the pointer or the finger. `variant="secondary"` is a gray plate and has no border at rest
- `UtilityCloseButton` has a thin line, so it can also be found on a picture of its own color

### New components

- Ideas of our own, to press, pull and turn: drop to add, step tray, frozen card, shredder, turning medal, toss bin, ripple code, waiting shutter, shutter wheel, tide chart, task to hour, flying progress, passport stamps, punch card, weighing scale, teleprompter, moon dial
- For choosing: chip group, bubble choice, category tree, time slots, weekly hours, month picker, language picker, location picker, product options, model selector
- For numbers: stacked meter, gauge, goal bar, hundred squares, ranked list, live chart, scatter chart, bars with a line, waterfall chart, money flow, treemap, review summary
- For shops: buy bar, address book, coupon wallet, gift card
- For pictures and video: picture, sortable grid, deep carousel, video trimmer, flying comments
- For text: text link, compare changes
- For getting around: menu button, floating toolbar, floating bubble, morph button, split view, scroll fade, scroll progress
- For places: places map, dot globe
- For movement: glow border, tilt card, rotating words
- For learning and sport: flashcards, interval timer
- Whole screens: notifications, privacy choices, two-factor sign in

### A whole app from your picks

- Pick components, screens and a design on [the Design page](https://touchmade.dev/design), or press Random. The page writes all of it into one short code
- `npx touchmade create my-app --kit <code>` makes a new Expo app with them, and it starts right away
- `npx touchmade add --kit <code>` puts them into an app you have. With Expo Router they stand under `/kit`, and without it they are one component. It keeps every file you changed and lists it. A second kit joins the first one, and your app keeps its design. Add `--overwrite` to take the design of the new kit. Nothing replaces a design or data you changed
- Every screen reads its content from one file in `kit/data`. To connect your server, change only those files

### Commands you may know from shadcn/ui

- `npx touchmade init` saves the folder of your components in `touchmade.json`. After that the commands work from any folder of your app, and `--path` chooses another place for the components
- `add` has `--diff`, `--dry-run` and `--view`. They show what is different, which files would come and their code, and write nothing
- `--overwrite` is the new name of `--replace`, which still works. `--all` brings every component
- `search`, `view`, `docs` and `info` find a component, show its code, give you its page and say what your app has. With `--json`, `search`, `docs` and `info` answer for a script or an assistant
- Every command takes `--cwd <folder>` and `--silent`

### New in the components you know

- `npx touchmade add button card` copies both. In 3.0.0 it copied only the first and said nothing about the other
- A name that doesn't exist stops the command before anything is copied, and it answers with the closest names. An option it doesn't know, such as `--replcae`, stops it too
- A button can ask before it acts, and say why it failed or why it is disabled
- The theme button can bring the new theme with a small scene, such as an archer, a cat, a magnet, a paper bird, falling letters or the flaps of a station board. You copy only the scene you use
- Drawn people can be described, with hair, skin and clothes, in the avatar and in 18 other components
- 20 more logos, among them Claude, ChatGPT, Gemini, Cursor, npm and pnpm, and a cookie icon
- Color picker, image picker, gradient picker, filter bar, progress steps and the choices of a questionnaire tell your app what was chosen
- The audio player has a volume, and the video player shows a video that you draw yourself
- Conversation screen: reactions (`onReact`), more to do with a message (`listMessageTools`), your own buttons in the field (`showFieldActions`), and a place for a recorder or a search (`insteadOfField`, `insteadOfBar`)
- Message scroller: `MessageScrollerList` for chats of any length. A chat of 5,000 messages opens as fast as one of 50, because only the messages near the screen are drawn. You give it `messages` and `renderMessage`, in place of `MessageScrollerViewport`, `MessageScrollerContent` and `MessageScrollerItem`. Those three still work as before and stay the simpler way for a short chat. `useMessageScroller` can also go to one message (`scrollToMessage`)
- Voice note: a longest time (`maxSeconds`), and it can start while it already records
- Order tracking: rows for the receipt and for returns (`receipt`, `returns`)
- Cart screen: it tells your app when the coupon changes (`onCouponChange`)
- Profile screen: the photo can be a button (`onOpenPicture`)
- A person's picture can fly from one screen to the next. Put `FlyingPictureRoom` from `flying-picture` around your screens, and give both pictures the same `flyingPictureId`

### Repaired

- The type check passes in a new Expo 58 and Expo 59 app. In 3.0.0 it failed in up to 50 files, for example on `dir` in `email-code-field.tsx`
- The day agenda, event calendar, project timeline and image cropper work in the browser of an Expo 58 app. In 3.0.0 they stopped it with an error
- Dragging is never the only way. Swiped rows, sortable lists, split panes, the confirm slider and the ticket that tears also work with single presses
- On Android, the page no longer scrolls away while you drag a control. On a wide control, such as the stars, a song or the tide chart, a finger that moves up or down still scrolls the page and changes nothing
- A slider reaches its highest value, and its two ends never cross
- A stepper corrects a typed number only when the typing is done
- A label names its switch and its checkbox for a screen reader
- In the browser of an Expo 58 app, a screen reader says what is chosen, open, busy or set, such as the open tab and the value of a slider
- The first press in a chat works while the keyboard is open
- In a browser, the Tab key and a screen reader go through the conversation screen from the oldest message to the newest. They went the other way round
- On an iPhone, somebody who starts writing no longer appears out of sight under the newest message of the conversation screen
- Scrolling in the message scroller no longer draws every message again, and its button no longer flashes up in a chat that fits
- The country list of the phone field starts in its search, the arrow keys start at the chosen country, and what the search finds shows at once
- A welcome screen that was hidden and comes back keeps its page and its words
- Pagination opens hidden pages one by one, and no page comes before the first
- The flags of Sicily and Sardinia no longer stand for each other
- A page from right to left keeps its full width in a browser
- The licenses of all work by others are in the package
- `npm install touchmade` also works in an Expo 59 app that still has React Native 0.89.0

No component was removed. It works in apps made with Expo 58 or Expo 59, as before.
