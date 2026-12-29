# What changed in Touchmade

## 4.0.0

31 new components, new layouts for others such as the breadcrumb and the filter bar, and one command that copies as many components as you name. Most components keep their names and props. The 13 with a new layout that don't are listed below, with what to write instead.

### How to update

Nothing in your app changes until you ask for it. Commit first, then run the command for the components you use:

```bash
npx touchmade@latest add button switch
```

Files that differ from this version stay as they are, and the command lists them. Add `--replace` to take the new ones. That also replaces the lines you changed yourself, and your commit still has them.

Take the new files of all your components together. They share files such as `design.ts`, and a mix of old and new ones can fail the type check.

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

If you keep a complete `WordsOfControls` object, these groups you already have need new words too: `button.yes`, `button.no`, `button.tryAgain`, `confirmSlider.pressAgain`, `audioPlayer.volume`, `audioPlayer.mute`, `audioPlayer.unmute`, `videoPlayer.play` and `profileScreen.openPicture`.

These types are gone together with what they described: `PageHeaderLayout`, `SectionHeaderLayout`, `SectionHeaderSearch`, `SectionHeaderTab`, `ActivityFeedLayout` and `ContentDividerVariant`. `SectionHeaderAction` has no `id` and no `variant` any more.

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
|                       | `secondaryLabel`, `onSecondaryPress`                                     | `closeLabel`, `onClose`                                                                |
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
|                       | `fieldLabel`, `secondaryLabel`, `onSecondaryPress` of it                 | `label`, `attachLabel`, `onAttach`                                                     |
|                       | `layout` of it                                                           | Remove it, the field grows by itself                                                   |
| Image picker          | `labels.sampleUrl`, `labels.photoLabel`                                  | `source`, `label`                                                                      |
|                       | `nextQuarterTurn`, and the labels for cropping and turning               | The component `image-cropper`                                                          |
|                       | Labels for exposure, highlights and shadows                              | `labels.light`                                                                         |
|                       | The label for saturation                                                 | `labels.color`                                                                         |
|                       | Labels for temperature and tint                                          | `labels.warmth`                                                                        |
|                       | Fill, fit and tile                                                       | Gone, there is nothing in their place                                                  |
| Gradient picker       | `copy`                                                                   | `labels`                                                                               |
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
- Tabs have a design of their own, with the same names and props. The open tab is open towards its page, and `border` is one line that climbs over it. Every tab is as high as a button
- Tabs in a row stay on one line. When they need more room they scroll, and the open one comes into view. `flexWrap` in the `style` of `TabsList` no longer makes a second row
- The words of `line`, `underline` and `minimal` tabs start where the page starts, and these tabs no longer grow by themselves. `style={{ flex: 1 }}` on each `TabsTrigger` fills the row
- A table has a design of its own, with the same names and props. A strong line opens the rows and a double line closes the total. Rows are taller, and headings are gray
- Rows of a `default` table have no lines between them. `variant="divided"` brings them back
- A selected row has a mark at its start, so it looks different from a striped one
- A `TableCaption` stays in place while a wide table scrolls
- Pagination has a design of its own, with the same names and props. Pages stand on a line, and its ink runs as far as the person has come. Dots and segments before the current page are ink too
- In a row that you build yourself, `passed` on `PaginationLink` and `PaginationEllipsis` runs the ink under the pages before the current one. Without it only the current page has ink
- Pages stand close together. In the button group the current page is gray on ink instead of black, and `PaginationAdvanced` goes on in a second row and shows only arrows on a phone
- Header navigation has a design of its own, with the same names and props. The current link and the smaller links below it are one sheet, and the header has less room around its content
- The menu of the header opens at its button without darkening the page, and the arrow keys walk through it. It is the panel of the other menus, so `touchmade add header-navigation` copies 16 more files. `closeMenuLabel` is now the name of the menu button while the menu is open
- A sidebar has a design of its own, with the same names and props. The open page has an ink mark at the edge of the column, however deep it lies. Rows reach from edge to edge, and pages that aren't open are gray
- `SidebarContent`, `SidebarGroup` and `SidebarMenu` no longer have room at their sides, and there is none between rows. Your own content in them needs `paddingHorizontal: 16`
- A long name in a sidebar ends in dots before its badge or its button. A badge is a plain number without a frame
- A sidebar folded to its signs hides the badges and buttons of its rows, because they covered the signs
- From right to left, a sidebar on a phone opens on the side where it stands on a wide screen

### New components

- For choosing: chip group, time slots, month picker, language picker, location picker, product options, model selector
- For numbers: stacked meter, gauge, live chart, scatter chart, treemap, review summary
- For pictures and video: picture, sortable grid, video trimmer
- For getting around: menu button, floating toolbar, floating bubble, morph button, split view, scroll fade, scroll progress
- For movement: glow border, tilt card, rotating words
- For learning and sport: flashcards, interval timer
- Whole screens: notifications, privacy choices, two-factor sign in

### A whole app from your picks

- Pick components, screens and a design on [the Design page](https://touchmade.dev/design), or press Random. The page writes all of it into one short code
- `npx touchmade create my-app --kit <code>` makes a new Expo app with them, and it starts right away
- `npx touchmade add --kit <code>` puts them into an app you have. With Expo Router they stand under `/kit`, and without it they are one component. It keeps every file you changed and lists it
- Every screen reads its content from one file in `kit/data`. To connect your server, change only those files

### New in the components you know

- `npx touchmade add button card` copies both. In 3.0.0 it copied only the first and said nothing about the other
- A name that doesn't exist stops the command before anything is copied, and it answers with the closest names. An option it doesn't know, such as `--replcae`, stops it too
- A button can ask before it acts, and say why it failed or why it is disabled
- The theme button can bring the new theme with a small scene, such as an archer, a cat or a falling page. You copy only the scene you use
- Drawn people can be described, with hair, skin and clothes, in the avatar and in 18 other components
- 20 more logos, among them Claude, ChatGPT, Gemini, Cursor, npm and pnpm, and a cookie icon
- Color picker, image picker, gradient picker, filter bar, progress steps and the choices of a questionnaire tell your app what was chosen
- The audio player has a volume, and the video player shows a video that you draw yourself
- Conversation screen: reactions (`onReact`), more to do with a message (`listMessageTools`), your own buttons in the field (`showFieldActions`), and a place for a recorder or a search (`insteadOfField`, `insteadOfBar`)
- Voice note: a longest time (`maxSeconds`), and it can start while it already records
- Order tracking: rows for the receipt and for returns (`receipt`, `returns`)
- Cart screen: it tells your app when the coupon changes (`onCouponChange`)
- Profile screen: the photo can be a button (`onOpenPicture`)
- A person's picture can fly from one screen to the next. Put `FlyingPictureRoom` from `flying-picture` around your screens, and give both pictures the same `flyingPictureId`

### Repaired

- The type check passes in a new Expo 58 and Expo 59 app. In 3.0.0 it failed in up to 50 files, for example on `dir` in `email-code-field.tsx`
- Dragging is never the only way. Swiped rows, sortable lists, split panes, the confirm slider and the ticket that tears also work with single presses
- A slider reaches its highest value, and its two ends never cross
- A stepper corrects a typed number only when the typing is done
- A label names its switch and its checkbox for a screen reader
- The first press in a chat works while the keyboard is open
- The country list of the phone field starts in its search, the arrow keys start at the chosen country, and what the search finds shows at once
- A welcome screen that was hidden and comes back keeps its page and its words
- Pagination opens hidden pages one by one, and no page comes before the first
- The flags of Sicily and Sardinia no longer stand for each other
- A page from right to left keeps its full width in a browser
- The licenses of all work by others are in the package
- `npm install touchmade` also works in an Expo 59 app that still has React Native 0.89.0

No component was removed. It works in apps made with Expo 58 or Expo 59, as before.
