import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { CARD_LINE, readMonthCardWidth } from './date-picker-card'
import { SharedDatePickerLooks } from './date-picker-looks'
import { type DatePickerProps, DatePickerRoot } from './date-picker-parts'

export type { DatePickerMode } from './date-picker-parts'
export type { DatePickerWords } from './date-picker-words'

export function DatePicker(settings: DatePickerProps) {
  const styles = useStyles(createDatePickerStyles)

  return (
    <SharedDatePickerLooks.Provider value={styles}>
      {/* A field and its calendar, a calendar, a range, or the day and time. */}
      <DatePickerRoot {...settings} />
    </SharedDatePickerLooks.Provider>
  )
}

// The strip on top of a leaf, a card and a chosen preset.
const BINDING_HEIGHT = 3
const LEAF_WIDTH = 40
const LEAF_EDGE = 4
// Between the leaf and the edge of the field around it.
const FIELD_EDGE = 5
const DOT_SIDE = 3
const DOT_GAP = 4
// The line between the two leaves of a range.
const LINE_WIDTH = 2
const LEAST_LINE = 16
// "September 29, 2027" and its leaf.
const NARROWEST_DAY = 200
const NARROWEST_TIME = 116

// The pieces of the picker read these looks by their names. The repeat picker
// takes the looks of its day field from here too.
/* eslint-disable react-native/no-unused-styles */
export function createDatePickerStyles(design: Design) {
  const styles = StyleSheet.create({
    // The button that opens the calendar.
    field: {
      width: '100%',
      maxWidth: design.dialogMaxWidth,
    },
    fieldButton: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      minHeight: design.controlHeight,
      paddingVertical: LEAF_EDGE,
      paddingStart: design.fieldPaddingHorizontal,
      paddingEnd: LEAF_EDGE,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    pressedField: {
      opacity: 0.6,
    },
    fieldDay: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 4,
    },
    placeholder: {
      color: design.mutedForeground,
    },

    // The calendar that floats over the page.
    floatingCard: {
      alignItems: 'center',
      paddingVertical: design.buttonPaddingSmall,
    },

    // The leaf of a paper calendar, with the weekday on it.
    leaf: {
      flexShrink: 0,
      alignItems: 'center',
      minWidth: LEAF_WIDTH,
      // Larger text on a phone makes the leaf and its field higher.
      minHeight: design.controlHeight - FIELD_EDGE * 2,
      overflow: 'hidden',
      borderRadius: Math.max(design.radiusMedium - FIELD_EDGE + 1, 0),
      backgroundColor: design.secondary,
    },
    leafBinding: {
      alignSelf: 'stretch',
      height: BINDING_HEIGHT,
      backgroundColor: design.emptyControl,
    },
    chosenLeafBinding: {
      backgroundColor: design.foreground,
    },
    unchosenDays: {
      gap: DOT_GAP,
      marginVertical: 'auto',
    },
    dayDots: {
      flexDirection: 'row',
      gap: DOT_GAP,
    },
    dayDot: {
      width: DOT_SIDE,
      height: DOT_SIDE,
      borderRadius: DOT_SIDE / 2,
      backgroundColor: design.emptyControl,
    },
    weekday: {
      marginVertical: 'auto',
      paddingHorizontal: design.captionGap,
      color: design.foreground,
      fontSize: design.labelSize - 2,
      lineHeight: design.labelSize + 4,
      fontWeight: '500',
    },

    // The card around a whole month, with the same strip on top.
    card: {
      alignSelf: 'flex-start',
      width: readMonthCardWidth(design),
      maxWidth: '100%',
      overflow: 'hidden',
      borderWidth: CARD_LINE,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
    },
    cardBinding: {
      height: BINDING_HEIGHT,
      backgroundColor: design.foreground,
    },
    month: {
      minWidth: '100%',
      // A month that slides away doesn't make the card scroll.
      overflow: 'hidden',
      paddingVertical: design.dialogGap,
    },
    monthMargin: {
      flex: 1,
    },

    // The day and the time side by side.
    momentColumn: {
      alignSelf: 'stretch',
      gap: design.dialogGap,
      width: '100%',
      maxWidth: design.dialogMaxWidth,
    },
    momentFields: {
      flexDirection: 'row',
      // In a narrow place the time goes below the day, so both can be read.
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      gap: design.actionGap,
    },
    dayField: {
      flexGrow: 3,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: NARROWEST_DAY,
    },
    timeField: {
      flexGrow: 2,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: NARROWEST_TIME,
    },

    // The range: two leaves on one line, the presets and the month.
    rangeColumn: {
      gap: design.dialogGap,
      width: '100%',
      maxWidth: readMonthCardWidth(design),
    },
    span: {
      flexDirection: 'row',
    },
    spanEnd: {
      flex: 1,
      gap: design.captionGap,
      minWidth: 0,
    },
    leafWithLine: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    line: {
      flex: 1,
      minWidth: LEAST_LINE,
      height: LINE_WIDTH,
      backgroundColor: design.border,
    },
    wholeLine: {
      backgroundColor: design.foreground,
    },
    spanCaption: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    spanDay: {
      paddingEnd: design.actionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    emptyDay: {
      color: design.mutedForeground,
    },
    presets: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.captionGap,
    },
    preset: {
      justifyContent: 'center',
      minHeight: design.controlHeightSmall,
      paddingHorizontal: design.fieldPaddingHorizontal,
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    pressedPreset: {
      opacity: 0.6,
    },
    disabledPreset: {
      opacity: design.disabledOpacity,
    },
    // A chosen preset carries the same strip as a leaf that is written on.
    presetBinding: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      height: BINDING_HEIGHT,
      backgroundColor: design.foreground,
    },
    presetLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
      fontWeight: '500',
    },
    chosenPresetLabel: {
      color: design.foreground,
    },
  })

  return styles
}

prepareStyles(createDatePickerStyles)
