import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { drawFocusRing } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CheckMark } from '../icons/check-mark'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { CloseIcon } from '../icons/single/close-glyph'
import { describePanelLooks } from '../overlays/panel-looks'
import { Text } from '../words-and-labels/text'
import {
  type ComboboxChipProps,
  ComboboxChipsInputField,
  type ComboboxChipsInputProps,
  type ComboboxChipsProps,
  type ComboboxCollectionProps,
  type ComboboxContentProps,
  type ComboboxEmptyProps,
  type ComboboxGroupProps,
  type ComboboxInputProps,
  type ComboboxItemProps,
  type ComboboxLabelProps,
  type ComboboxListProps,
  ComboboxMarkButton,
  ComboboxOpener,
  ComboboxPanel,
  type ComboboxProps,
  ComboboxQuery,
  ComboboxRoot,
  ComboboxRow,
  type ComboboxSeparatorProps,
  ComboboxSlotWords,
  type ComboboxTriggerProps,
  type ComboboxValueProps,
  searchPresetLabel,
  useComboboxChip,
  useComboboxChipsLook,
  useComboboxField,
  useComboboxIsListEmpty,
  useComboboxIsOpen,
  useComboboxPickedLabel,
} from './combobox-parts'

export { useComboboxAnchor } from './combobox-parts'

export function Combobox(props: ComboboxProps) {
  const styles = useStyles(createStyles)

  return (
    <ComboboxRoot
      {...props}
      itemKind={ComboboxItem}
      anchorStyle={styles.anchor}
    >
      {props.children}
    </ComboboxRoot>
  )
}

export function ComboboxInput({
  children,
  showTrigger = true,
  showClear = false,
  style,
  ...settings
}: ComboboxInputProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const field = useComboboxField(settings)

  return (
    <View
      style={[
        styles.field,
        (showTrigger || showClear) && styles.fieldEndingInButton,
        field.hasFocusRing && styles.fieldFocused,
        field.isBlocked && styles.disabled,
        style,
      ]}
    >
      <ComboboxQuery {...settings} style={styles.query} />

      {children}

      {showTrigger && (
        <ComboboxMarkButton
          isBlocked={field.isBlocked}
          label={field.words.showChoices}
          mark={
            <ChevronDownIcon
              color={pickArrowColor(field.isOpen, design)}
              width={CHEVRON_SIZE}
            />
          }
          style={styles.markButton}
          onPress={field.toggleList}
        />
      )}

      {showClear && (
        <ComboboxMarkButton
          isBlocked={field.isBlocked}
          label={field.words.clearChoice}
          mark={
            <CloseIcon color={design.mutedForeground} width={CHEVRON_SIZE} />
          }
          style={styles.markButton}
          onPress={field.clearPicked}
        />
      )}
    </View>
  )
}

export function ComboboxContent(settings: ComboboxContentProps) {
  const styles = useStyles(createStyles)
  const { surface, rows } = useStyles(describePanelLooks)

  return (
    <ComboboxPanel
      {...settings}
      rowsStyle={rows}
      underFieldStyle={[surface, styles.listUnderField]}
    />
  )
}

export function ComboboxList({ children, style }: ComboboxListProps) {
  return <View style={style}>{children}</View>
}

export function ComboboxItem(settings: ComboboxItemProps) {
  const { markSlot, wordsChosen } = useStyles(describePanelLooks)

  return (
    <ComboboxRow
      {...settings}
      markStyle={markSlot}
      pickedWordsStyle={wordsChosen}
      mark={<CheckMark />}
    />
  )
}

export function ComboboxGroup({ children, style }: ComboboxGroupProps) {
  return (
    <View role="group" style={style}>
      {children}
    </View>
  )
}

export function ComboboxLabel({ children, style }: ComboboxLabelProps) {
  const { label } = useStyles(describePanelLooks)
  const styles = useStyles(createStyles)

  return <Text style={[label, styles.groupLabel, style]}>{children}</Text>
}

export function ComboboxCollection({
  children,
  style,
}: ComboboxCollectionProps) {
  if (style == null) {
    return children
  }

  return <View style={style}>{children}</View>
}

export function ComboboxEmpty({ children, style }: ComboboxEmptyProps) {
  const styles = useStyles(createStyles)
  const isListEmpty = useComboboxIsListEmpty()

  if (isListEmpty == false) {
    return null
  }

  return <Text style={[styles.empty, style]}>{children}</Text>
}

export function ComboboxSeparator({ style }: ComboboxSeparatorProps) {
  const { separator } = useStyles(describePanelLooks)

  return <View style={[separator, style]} />
}

export function ComboboxChips({ children, style }: ComboboxChipsProps) {
  const styles = useStyles(createStyles)
  const look = useComboboxChipsLook()

  return (
    <View
      style={[
        styles.chips,
        look == 'row-marked' && styles.chipsOpen,
        look == 'focused' && styles.fieldFocused,
        style,
      ]}
    >
      {children}
    </View>
  )
}

export function ComboboxChip({
  children,
  words,
  showRemove = true,
  style,
}: ComboboxChipProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const chip = useComboboxChip(children, words)

  return (
    <View style={[styles.chip, style]}>
      <ComboboxSlotWords style={styles.chipWords}>{children}</ComboboxSlotWords>

      {showRemove && (
        <ComboboxMarkButton
          isBlocked={chip.isBlocked}
          label={chip.removeLabel}
          mark={
            <CloseIcon color={design.mutedForeground} width={CHEVRON_SIZE} />
          }
          style={styles.markButton}
          onPress={chip.remove}
        />
      )}
    </View>
  )
}

export function ComboboxChipsInput({
  style,
  ...settings
}: ComboboxChipsInputProps) {
  const styles = useStyles(createStyles)

  return (
    <ComboboxChipsInputField {...settings} style={[styles.chipsQuery, style]} />
  )
}

export function ComboboxTrigger({
  children,
  label,
  style,
}: ComboboxTriggerProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isOpen = useComboboxIsOpen()

  return (
    <ComboboxOpener
      label={label}
      boxStyle={styles.field}
      blockedStyle={styles.disabled}
      style={style}
    >
      {children}
      <ChevronDownIcon
        color={pickArrowColor(isOpen, design)}
        width={CHEVRON_SIZE}
      />
    </ComboboxOpener>
  )
}

// The picked words, or your own words while nothing is picked.
export function ComboboxValue({ children, style }: ComboboxValueProps) {
  const styles = useStyles(createStyles)
  const pickedLabel = useComboboxPickedLabel()

  if (pickedLabel == null) {
    return <Text style={[styles.hintWords, style]}>{children}</Text>
  }

  return <Text style={[styles.pickedWords, style]}>{pickedLabel}</Text>
}

// The words of the row with this value, also before the list has opened.
export function findPresetLabel(children: ReactNode, choice: string | null) {
  return searchPresetLabel(children, choice, ComboboxItem)
}

function pickArrowColor(isOpen: boolean, design: Design) {
  if (isOpen) {
    return design.foreground
  }

  return design.mutedForeground
}

const CHEVRON_SIZE = 16
const TALLEST_LIST_UNDER_FIELD = 240

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    anchor: {
      alignSelf: 'stretch',
      gap: design.captionGap,
    },
    // Android shows the list under the field, as a part of the page.
    listUnderField: {
      maxHeight: TALLEST_LIST_UNDER_FIELD,
    },
    field: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      minHeight: design.controlHeight,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.fieldPaddingHorizontal,
      backgroundColor: design.background,
    },
    chipsOpen: {
      borderColor: design.focusRing,
    },
    fieldFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    // The mark button is wider than its icon, so the field gives that room back
    // and the chevron lines up with the other closed fields.
    fieldEndingInButton: {
      paddingEnd:
        design.fieldPaddingHorizontal -
        (design.controlHeightExtraSmall - CHEVRON_SIZE) / 2,
    },
    query: {
      flexGrow: 1,
      flexShrink: 1,
      margin: 0,
      padding: 0,
      outlineWidth: 0,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    markButton: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: design.controlHeightExtraSmall,
      minHeight: design.controlHeightExtraSmall,
    },
    groupLabel: {
      // Starts where the rows' words start: past their padding, mark and gap.
      paddingStart: design.actionGap + design.switchThumb + design.actionGap,
    },
    empty: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      paddingVertical: design.actionGap,
      textAlign: 'center',
    },
    chips: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.actionGap,
      minHeight: design.controlHeight,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
      backgroundColor: design.background,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      minHeight: design.controlHeightExtraSmall,
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.actionGap,
      backgroundColor: design.secondary,
    },
    chipWords: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
    },
    chipsQuery: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: design.controlHeightLarge,
      margin: 0,
      padding: 0,
      outlineWidth: 0,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    pickedWords: {
      color: design.foreground,
      flexGrow: 1,
      flexShrink: 1,
      fontSize: design.labelSize,
    },
    hintWords: {
      color: design.mutedForeground,
      flexGrow: 1,
      flexShrink: 1,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)
