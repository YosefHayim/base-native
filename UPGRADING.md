# From version 2 to version 3

In version 3 the same thing has the same name in every control. The old names are gone. TypeScript marks every place in your app that still uses one, and the lists below say what to write there.

If your `import` lines point at the package, follow the lists. If you copied the controls into your app, read the next step first.

## Files you copied from version 2

Copied controls are yours and keep working. But don't mix versions: a control from version 3 gives the others their new names, and a `button.tsx` from version 2 doesn't know them. Choose one:

- **Move to version 3.** Commit your work, then run `npx base-native add <name> --replace` for each control you copied. It also replaces the files that control imports, so put your own changes back from the commit. Then follow the lists below.
- **Stay on version 2.** Add new controls with `npx base-native@2 add <name>`.

`add` no longer stops at a file that differs from its own. It keeps your file, adds what is missing and lists what it kept. It can't tell whether you changed a file or copied it from an older version.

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
| `onSubmitEmail`, `onSubmitAddress`, `onSubscribe`                                                               | `onSubmit`                                                                                                                |

## Sizes

Every control uses `xs`, `sm`, `md`, `lg` and `xl`.

| Before                                             | Now                             |
| -------------------------------------------------- | ------------------------------- |
| `extraSmall`, `small`, `medium`, `large`           | `xs`, `sm`, `md`, `lg`          |
| `default`                                          | `md`                            |
| `s`, `m`, `l`                                      | `sm`, `md`, `lg`                |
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
| Swipe action, each button                               | `tone="plain"`, `tone="danger"`          | `variant="default"`, `variant="destructive"` |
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
| Filter bar, a period                 | `isChosen` → `selected`                                                                                                                                                                     |
| Gradient picker                      | `startingKind` → `defaultKind`                                                                                                                                                              |
| Image viewer                         | `place` → `index`, `defaultPlace` → `defaultIndex`, `onPlaceChange` → `onIndexChange`                                                                                                       |
| Index bar                            | `markedLetter` → `value`, `defaultMarkedLetter` → `defaultValue`, `onMarkLetter` → `onValueChange`                                                                                          |
| Input OTP                            | `onChange` → `onChangeText`                                                                                                                                                                 |
| Masked field                         | `digits` → `value`, `onType` → `onChangeText`, `maskKind` → `kind`                                                                                                                          |
| Message                              | `receipt` → `status`                                                                                                                                                                        |
| Metric, in `menu`                    | `onSelectAction` → `onActionPress`                                                                                                                                                          |
| Progress steps                       | `startingId` → `defaultValue`                                                                                                                                                               |
| Pull to refresh                      | `phase` → `status`                                                                                                                                                                          |
| Section footer                       | `isCard` → `card`                                                                                                                                                                           |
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

The code block no longer exports `copyCode`. For a button that copies, use `CopyButton` from `base-native/copy-button`. In copied files the function is now `copyText`, in the `copy-text.ts` that comes with the code block.

## Page sections

| Section                                                                  | Before → now                                 |
| ------------------------------------------------------------------------ | -------------------------------------------- |
| Banners                                                                  | `theme` → `variant`                          |
| Careers, content, hero, metrics, pricing, social proof and team sections | `variant` → `layout`                         |
| Footers                                                                  | `variant` → `layout`, `note` → `description` |
| Header sections, each action                                             | `isPrimary` → `primary`                      |
| Hero, in `content`                                                       | `showsProofDots` → `showProofDots`           |
| Pricing, each plan                                                       | `isFeatured` → `featured`                    |
| Testimonials                                                             | `variant` → `layout`, `shape` → `layout`     |

## Type names

An exported type is named after its setting. `NoticeTone` is now `NoticeVariant`, and `MarketingBlogDesign` is `MarketingBlogLayout`. Two follow the name of their control instead: `SocialTone` is `SocialButtonVariant`, and `TestimonialShape` is `TestimonialCardLayout`.

Take care with these. The name still exists, but it now means something else:

| Name                     | In version 2           | In version 3         | What it meant before is now |
| ------------------------ | ---------------------- | -------------------- | --------------------------- |
| `MarketingFooterVariant` | which footer           | `default` or `brand` | `MarketingFooterLayout`     |
| `PricingVariant`         | which pricing section  | `default` or `brand` | `PricingLayout`             |
| `SocialProofVariant`     | which section          | `default` or `brand` | `SocialProofLayout`         |
| `TestimonialVariant`     | which section          | `default` or `brand` | `TestimonialsLayout`        |
| `MarketingContentLayout` | how a section is built | which section        | `MarketingContentPlan`      |
| `MetricsLayout`          | how a section is built | which section        | `MetricsPlan`               |

`BlogTone` keeps its name, and its value `plain` is `default`.

## What looks different

TypeScript doesn't mark these.

- **Checkbox:** without `children` it now draws a check mark, or a dash for `indeterminate`. Before, the box was only filled.
- **Illustration:** the picture is a drawn scene that moves. `animated={false}` keeps it still.
  - It is no longer square: 96 × 77, 176 × 141 and 280 × 224. Before, it was 112, 176 and 248 on each side.
  - The plate for your own `children` is smaller: 36, 65 and 104. Before, it was 56, 88 and 124.
  - `IllustrationIcon` is 18, 30 and 48 wide. Before, it was 28, 40 and 52. Its colored part follows `primary`, not `foreground`.
  - A picture with a `label` is now one stop for a screen reader. Without a `label` the screen reader skips it.
  - `readIllustrationDesign` returns `canvas`, `height`, `plate`, `mark` and `isDetailed`. The numbers of the old rings, sparks and frame are gone.
- **`style` reaches one element, the outer frame.** In form, field, checkbox, table, hover card, code block and chart it used to reach an inner element too.
  - **Form and field:** `gap` and `flexDirection` in `style` no longer arrange the children. Put the children in your own `View` with that style.
  - **Checkbox:** `width`, `height`, `borderColor` and `backgroundColor` in `style` no longer change the box. Use `style` for the place and margin of the checkbox. To change the box, copy the control with `npx base-native add checkbox` and edit it.
  - **Code block:** `backgroundColor` and `borderColor` in `style` paint behind the block, not the block itself.
