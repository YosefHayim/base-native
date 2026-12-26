# From version 2 to version 3

In version 3 the same thing has the same name in every control. The old names are gone. TypeScript marks every place in your app that still uses one, and the lists below say what to write there.

Controls you copied with `npx base-native add` are yours and keep working. Only `import` lines that point at the package need this.

## Names that changed everywhere

| Before                                                                                                          | Now                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `isDisabled`, `isInvalid`, `isOpen`, `isActive`, `isSelected`, `isFramed`, `isCentered`, `isDocked`, `isUnread` | the same word without `is`: `disabled`, `invalid`, `open`, `active`, `selected`, `framed`, `centered`, `docked`, `unread` |
| `showsBreak`, `showsConnectors`, `showsMarks`, `isConnectorShown`                                               | `showBreak`, `showConnectors`, `showMarks`, `showConnector`                                                               |
| `startsOpen`                                                                                                    | `defaultOpen`                                                                                                             |
| `supporting`, `subtitle`                                                                                        | `description`                                                                                                             |
| `tone`, `look`, `appearance`                                                                                    | `variant`                                                                                                                 |
| `design`, `flow`, `tier`                                                                                        | `layout`                                                                                                                  |
| `alignment`                                                                                                     | `align`, and its value `left` is `start`                                                                                  |
| `dismissLabel`, `shutLabel`                                                                                     | `closeLabel`                                                                                                              |
| `onDismiss`, `onCloseNotice`                                                                                    | `onClose`                                                                                                                 |
| `onPressPrimary`, `onPrimaryAction`                                                                             | `onPrimaryPress`                                                                                                          |
| `onPressSecondary`, `onSecondaryAction`                                                                         | `onSecondaryPress`                                                                                                        |
| `onPressNext`, `onPressPrevious`, `onPressTrailing`, `onPressButton`, `onGoBack`                                | `onNextPress`, `onPreviousPress`, `onTrailingPress`, `onButtonPress`, `onBackPress`                                       |
| `onSelectMenuAction`, `onSelectPlan`                                                                            | `onMenuActionPress`, `onPlanPress`                                                                                        |
| `onPickPage`, `onTurnPage`                                                                                      | `onPageChange`                                                                                                            |
| `onSortColumn`                                                                                                  | `onSortChange`                                                                                                            |
| `onSubmitEmail`, `onSubscribe`                                                                                  | `onSubmit`                                                                                                                |

## Sizes

Every control uses `xs`, `sm`, `md`, `lg` and `xl`.

| Before                                             | Now                             |
| -------------------------------------------------- | ------------------------------- |
| `extraSmall`, `small`, `medium`, `large`           | `xs`, `sm`, `md`, `lg`          |
| `default`                                          | `md`                            |
| `s`, `m`, `l` (dot, flag, rating)                  | `sm`, `md`, `lg`                |
| `iconExtraSmall`, `iconSmall`, `iconLarge`         | `icon-xs`, `icon-sm`, `icon-lg` |
| `narrow` (sheet)                                   | `sm`                            |
| `density="simple"`, `density="medium"` (tree view) | `size="sm"`, `size="md"`        |

## Looks

`default` is the quiet look and `primary` is the filled one.

| Control                                                 | Before                                   | Now                                          |
| ------------------------------------------------------- | ---------------------------------------- | -------------------------------------------- |
| Alert dialog buttons, badge, bubble, input group button | `variant="default"`                      | `variant="primary"`                          |
| Action sheet, contact section, footers, testimonials    | `tone="plain"`                           | `variant="default"`                          |
| Table                                                   | `look="plain"`                           | `variant="default"`                          |
| Footers                                                 | `tone="branded"`                         | `variant="brand"`                            |
| Notice bar                                              | `tone="neutral"`, `tone="danger"`        | `variant="default"`, `variant="destructive"` |
| App store buttons                                       | `variant="filled"`, `variant="outlined"` | `variant="default"`, `variant="outline"`     |
| Utility buttons                                         | `variant="tertiary"`                     | `variant="ghost"`                            |

## Names that changed in one control

| Control                              | Before → now                                                                                                                                                                                |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App bar                              | `place` → `side`                                                                                                                                                                            |
| Attachment, illustration             | `state` → `status`                                                                                                                                                                          |
| Background pattern, separator        | `kind` → `variant`                                                                                                                                                                          |
| Calendar                             | `selected` → `value`, `onSelect` → `onValueChange`, `isToday` → `today`, `isOutside` → `outside`, `isRangeStart` → `rangeStart`, `isRangeMiddle` → `rangeMiddle`, `isRangeEnd` → `rangeEnd` |
| Color picker                         | `startingName` → `defaultValue`                                                                                                                                                             |
| Command                              | `startingQuery` → `defaultQuery`, `chosen` → `selected`, `onSelect` → `onPress`                                                                                                             |
| Context menu, dropdown menu, menubar | `onSelect` → `onPress`                                                                                                                                                                      |
| Dialog                               | `message` → `description`                                                                                                                                                                   |
| Gradient picker                      | `startingKind` → `defaultKind`                                                                                                                                                              |
| Image viewer                         | `place` → `index`, `defaultPlace` → `defaultIndex`, `onPlaceChange` → `onIndexChange`                                                                                                       |
| Index bar                            | `markedLetter` → `value`, `defaultMarkedLetter` → `defaultValue`, `onMarkLetter` → `onValueChange`                                                                                          |
| Input OTP                            | `onChange` → `onChangeText`                                                                                                                                                                 |
| Masked field                         | `digits` → `value`, `onType` → `onChangeText`, `maskKind` → `kind`                                                                                                                          |
| Message                              | `receipt` → `status`                                                                                                                                                                        |
| Progress steps                       | `startingId` → `defaultValue`                                                                                                                                                               |
| Pull to refresh                      | `phase` → `status`                                                                                                                                                                          |
| Sidebar                              | `chosenRailName` → `selectedRailName`                                                                                                                                                       |
| Stepper                              | `amount` → `value`, `defaultAmount` → `defaultValue`, `leastAmount` → `min`, `mostAmount` → `max`, `amountStep` → `step`, `onChangeAmount` → `onValueChange`                                |
| Swipe action                         | `detail` → `description`                                                                                                                                                                    |
| Switch                               | `isOn` → `checked`, `onToggle` → `onCheckedChange`                                                                                                                                          |
| Tab bar                              | `activeName` → `value`, `defaultActiveName` → `defaultValue`, `onActiveNameChange` → `onValueChange`                                                                                        |
| Table                                | `place` → `index`, `isLast` → `last`                                                                                                                                                        |
| Text field                           | `typedText` → `value`, `onType` → `onChangeText`, `fieldKind` → `kind`                                                                                                                      |
| Theme toggle                         | `themeMode` → `colorMode`, `onThemeModeChange` → `onColorModeChange`                                                                                                                        |
| Tree view                            | `density` → `size`                                                                                                                                                                          |
| Wheel picker                         | `chosenIds` → `value`, `defaultChosenIds` → `defaultValue`                                                                                                                                  |

## Page sections

| Section                                                                  | Before → now                                 |
| ------------------------------------------------------------------------ | -------------------------------------------- |
| Banners                                                                  | `theme` → `variant`                          |
| Careers, content, hero, metrics, pricing, social proof and team sections | `variant` → `layout`                         |
| Footers                                                                  | `variant` → `layout`, `note` → `description` |
| Testimonials                                                             | `variant` → `layout`, `shape` → `layout`     |

## Type names

An exported type is named after its setting. `BreadcrumbLook` is now `BreadcrumbVariant`, and `MarketingBlogDesign` is `MarketingBlogLayout`.

## Adding a control

`npx base-native add` no longer stops when you changed one of the files. It keeps yours, adds what is missing and lists what it kept. Add `--replace` to take the new version of those files too.
