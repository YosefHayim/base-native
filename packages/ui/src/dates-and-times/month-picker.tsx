import { StyleSheet } from 'react-native'

import { drawFocusRing } from '../design/design'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { CHOICE_HEIGHT } from './month-picker-grid'
import { SharedMonthPickerLooks } from './month-picker-looks'
import { type MonthPickerProps, MonthPickerRoot } from './month-picker-parts'

export type { CalendarSpan } from './calendar-days'
export type { MonthPickerMode } from './month-picker-words'

export function MonthPicker(settings: MonthPickerProps) {
  const styles = useStyles(createStyles)

  return (
    <SharedMonthPickerLooks.Provider value={styles}>
      {/* The year between its arrows and the months, inline or in a field. */}
      <MonthPickerRoot {...settings} />
    </SharedMonthPickerLooks.Provider>
  )
}

const TOUCH_SIDE = 44

// The pieces of the picker read these looks by their names.
/* eslint-disable react-native/no-unused-styles */
export function createStyles(design: Design) {
  const styles = StyleSheet.create({
    inline: {
      width: 300,
      maxWidth: '100%',
    },

    // The field that opens the months.
    column: {
      alignSelf: 'stretch',
      gap: design.captionGap,
    },
    fieldCaption: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    field: {
      height: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    openField: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    invalidField: {
      borderColor: design.destructive,
    },
    disabledField: {
      opacity: design.disabledOpacity,
    },
    fieldWords: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    placeholder: {
      color: design.mutedForeground,
    },
    fieldSign: {
      color: design.mutedForeground,
    },
    // Floats over the page.
    panel: {
      padding: design.buttonPaddingSmall,
    },

    // The title between its two arrows.
    pagesRoom: {
      gap: design.captionGap,
    },
    // Until the picker knows which year it is.
    unseen: {
      opacity: 0,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
    },
    pressedTitle: {
      backgroundColor: design.accent,
    },
    titleWords: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    titleSign: {
      color: design.mutedForeground,
    },
    turnButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    disabledTurnButton: {
      opacity: 0.3,
    },
    turnSign: {
      color: design.foreground,
    },

    // The months, or the years.
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    choicePlace: {
      width: '33.333%',
      height: CHOICE_HEIGHT,
      paddingVertical: 2,
    },
    choice: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    // Where a span would end.
    pointedChoice: {
      backgroundColor: design.secondaryPressed,
    },
    chosenChoice: {
      backgroundColor: design.primary,
    },
    disabledChoice: {
      opacity: 0.4,
    },
    choiceLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    chosenLabel: {
      color: design.primaryForeground,
    },
    todayMark: {
      position: 'absolute',
      bottom: 6,
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: design.primaryInk,
    },
    chosenTodayMark: {
      backgroundColor: design.primaryForeground,
    },

    // The band through a span.
    band: {
      position: 'absolute',
      top: 2,
      bottom: 2,
      start: 0,
      end: 0,
      backgroundColor: design.secondary,
    },
    pointedBand: {
      opacity: 0.6,
    },
    bandFromMiddle: {
      start: '50%',
    },
    bandToMiddle: {
      end: '50%',
    },
    bandStartsRow: {
      borderTopStartRadius: design.radiusLarge,
      borderBottomStartRadius: design.radiusLarge,
    },
    bandEndsRow: {
      borderTopEndRadius: design.radiusLarge,
      borderBottomEndRadius: design.radiusLarge,
    },

    // The span in words, under the months.
    spanLine: {
      minHeight: 40,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: design.actionGap,
      marginTop: design.captionGap,
      paddingTop: design.actionGap,
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    spanWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    quietSpan: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    spanCount: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
