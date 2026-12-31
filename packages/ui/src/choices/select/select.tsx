import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { CheckMark } from '../../icons/check-mark'
import { ChevronDownIcon } from '../../icons/single/chevron-down-glyph'
import { ChevronUpIcon } from '../../icons/single/chevron-up-glyph'
import { describePanelLooks } from '../../overlays/panel-looks'
import { Text } from '../../words-and-labels/text/text'
import {
  SelectBox,
  type SelectContentProps,
  type SelectGroupProps,
  type SelectItemProps,
  type SelectLabelProps,
  SelectList,
  type SelectProps,
  SelectRoot,
  SelectRow,
  type SelectSeparatorProps,
  type SelectTriggerProps,
  type SelectValueProps,
  SelectWords,
  searchItemLabel,
} from './parts'

export {
  type SelectPosition,
  SelectScrollDownButton,
  SelectScrollUpButton,
  type SelectTriggerSize,
} from './parts'

export function Select(settings: SelectProps) {
  return <SelectRoot {...settings} itemKind={SelectItem} />
}

export function SelectTrigger({
  children,
  size = 'md',
  ...settings
}: SelectTriggerProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <SelectBox
      {...settings}
      anchorStyle={styles.anchor}
      boxStyle={[styles.trigger, size == 'sm' && styles.triggerSmall]}
      blockedStyle={styles.disabled}
    >
      {children}
      <ChevronDownIcon color={design.mutedForeground} width={16} />
    </SelectBox>
  )
}

export function SelectValue(settings: SelectValueProps) {
  const styles = useStyles(createStyles)

  return (
    <SelectWords
      {...settings}
      wordsStyle={styles.selectedWords}
      placeholderStyle={styles.placeholderWords}
    />
  )
}

export function SelectContent(settings: SelectContentProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { rows } = useStyles(describePanelLooks)

  return (
    <SelectList
      {...settings}
      listStyle={rows}
      scrollerStyle={styles.scroller}
      scrollButtonStyle={styles.scrollButton}
      upSign={<ChevronUpIcon color={design.mutedForeground} width={16} />}
      downSign={<ChevronDownIcon color={design.mutedForeground} width={16} />}
    />
  )
}

export function SelectItem(settings: SelectItemProps) {
  const { markSlot, wordsChosen } = useStyles(describePanelLooks)

  return (
    <SelectRow
      {...settings}
      markStyle={markSlot}
      chosenWordsStyle={wordsChosen}
      mark={<CheckMark />}
    />
  )
}

export function SelectGroup({ children, style }: SelectGroupProps) {
  return (
    <View role="group" style={style}>
      {children}
    </View>
  )
}

export function SelectLabel({ children, style }: SelectLabelProps) {
  const { label } = useStyles(describePanelLooks)
  const styles = useStyles(createStyles)

  return <Text style={[label, styles.groupLabel, style]}>{children}</Text>
}

export function SelectSeparator({ style }: SelectSeparatorProps) {
  const { separator } = useStyles(describePanelLooks)

  return <View style={[separator, style]} />
}

// The words of the row with this value, also before the list has opened.
export function findItemLabel(children: ReactNode, choice: string) {
  return searchItemLabel(children, choice, SelectItem)
}

// A ScrollView only scrolls when its height is bounded.
const SHOWN_ROWS = 7.5

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    anchor: {
      alignSelf: 'flex-start',
    },
    trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
      height: design.controlHeight,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.fieldPaddingHorizontal,
      backgroundColor: design.background,
    },
    triggerSmall: {
      height: design.controlHeightSmall,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    selectedWords: {
      color: design.foreground,
      flexShrink: 1,
      fontSize: design.labelSize,
    },
    placeholderWords: {
      color: design.mutedForeground,
    },
    scroller: {
      flexGrow: 0,
      flexShrink: 1,
      maxHeight: design.controlHeight * SHOWN_ROWS,
    },
    groupLabel: {
      // Starts where the rows' words start: past their padding, mark and gap.
      paddingStart: design.actionGap + design.switchThumb + design.actionGap,
    },
    scrollButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: design.captionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
