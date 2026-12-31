import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { WEEK_GAP } from './calendar-day-grid'
import { SharedCalendarLooks } from './calendar-looks'
import {
  CalendarDay,
  type CalendarDayButtonProps,
  CalendarHeading,
  CalendarPageRoom,
  type CalendarProps,
  CalendarRoot,
  CalendarTodayButton,
} from './calendar-parts'

export {
  isSameCalendarDay,
  listMonthWeeks,
  pickNextRange,
  readCalendarDayFlags,
  readMonthStart,
  readOpeningMonth,
  shiftMonth,
} from './calendar-days'
export type { CalendarWords } from './calendar-words'

export function Calendar(settings: CalendarProps) {
  const styles = useStyles(createStyles)

  return (
    <CalendarRoot {...settings} looks={styles}>
      {/* The month between its two arrows. */}
      <CalendarHeading />

      {/* Only there with showToday. */}
      <CalendarTodayButton />

      {/* The days, the months or the years. */}
      <CalendarPageRoom />
    </CalendarRoot>
  )
}

// One day on its own, outside a calendar.
export function CalendarDayButton(settings: CalendarDayButtonProps) {
  const styles = useStyles(createStyles)

  return (
    <SharedCalendarLooks.Provider value={styles}>
      <CalendarDay {...settings} keyboard={null} />
    </SharedCalendarLooks.Provider>
  )
}

const TODAY_DOT_SIZE = 4
const TODAY_DOT_FROM_BOTTOM = 5

// The pieces of the calendar read these looks by their names.
/* eslint-disable react-native/no-unused-styles */
function createStyles(design: Design) {
  const cellSide = design.controlHeight

  const styles = StyleSheet.create({
    room: {
      alignSelf: 'flex-start',
      gap: design.dialogGap,
    },

    // The month between its two arrows.
    caption: {
      alignItems: 'center',
      flexDirection: 'row',
      height: design.controlHeight,
      justifyContent: 'space-between',
    },
    title: {
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      flexDirection: 'row',
      flexShrink: 1,
      gap: design.captionGap,
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingExtraSmall,
    },
    // With captionLayout="dropdown".
    framedTitle: {
      borderColor: design.border,
      borderWidth: 1,
    },
    hoveredTitle: {
      backgroundColor: design.accent,
    },
    pressedTitle: {
      backgroundColor: design.secondaryPressed,
    },
    titleLabel: {
      color: design.foreground,
      flexShrink: 1,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    titleArrow: {
      color: design.mutedForeground,
    },
    turnButton: {
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      height: design.controlHeight,
      justifyContent: 'center',
      width: design.controlHeight,
    },
    turnArrow: {
      color: design.foreground,
    },
    // With buttonVariant="default".
    filledTurnButton: {
      backgroundColor: design.primary,
    },
    filledTurnArrow: {
      color: design.primaryForeground,
    },
    disabledTurnButton: {
      opacity: design.disabledOpacity,
    },

    todayButton: {
      alignItems: 'center',
      alignSelf: 'center',
      borderRadius: design.radiusMedium,
      height: design.controlHeight,
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingExtraSmall,
    },
    disabledTodayButton: {
      opacity: design.disabledOpacity,
    },
    todayLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },

    // The days.
    grid: {
      gap: WEEK_GAP,
    },
    week: {
      flexDirection: 'row',
    },
    weekday: {
      alignItems: 'center',
      height: cellSide,
      justifyContent: 'center',
      overflow: 'hidden',
      width: cellSide,
    },
    weekdayLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    emptyDay: {
      height: cellSide,
      width: cellSide,
    },
    day: {
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      height: cellSide,
      justifyContent: 'center',
      width: cellSide,
    },
    // Between the two ends of a range.
    middleDay: {
      backgroundColor: design.secondary,
    },
    chosenDay: {
      backgroundColor: design.primary,
    },
    disabledDay: {
      opacity: design.disabledOpacity,
    },
    dayLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    quietDayLabel: {
      color: design.mutedForeground,
    },
    chosenDayLabel: {
      color: design.primaryForeground,
    },
    // The dot under the number of today.
    todayMark: {
      backgroundColor: design.primaryInk,
      borderRadius: TODAY_DOT_SIZE / 2,
      bottom: TODAY_DOT_FROM_BOTTOM,
      height: TODAY_DOT_SIZE,
      position: 'absolute',
      width: TODAY_DOT_SIZE,
    },
    chosenTodayMark: {
      backgroundColor: design.primaryForeground,
    },

    // A range while it grows or shrinks.
    growingDays: {
      backgroundColor: design.secondary,
    },
    growingEnd: {
      backgroundColor: design.primary,
    },
    growingRoundStart: {
      borderStartStartRadius: design.radiusMedium,
      borderEndStartRadius: design.radiusMedium,
    },
    growingRoundEnd: {
      borderStartEndRadius: design.radiusMedium,
      borderEndEndRadius: design.radiusMedium,
    },

    // The months and the years.
    choiceRow: {
      alignItems: 'center',
      flex: 1,
      flexDirection: 'row',
      gap: design.captionGap,
    },
    choice: {
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      flex: 1,
      height: design.controlHeight,
      justifyContent: 'center',
    },
    shownChoice: {
      backgroundColor: design.primary,
    },
    disabledChoice: {
      opacity: design.disabledOpacity,
    },
    choiceLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    disabledChoiceLabel: {
      color: design.mutedForeground,
    },
    shownChoiceLabel: {
      color: design.primaryForeground,
    },
    choiceTodayMark: {
      backgroundColor: design.primaryInk,
      borderRadius: TODAY_DOT_SIZE / 2,
      bottom: TODAY_DOT_FROM_BOTTOM,
      height: TODAY_DOT_SIZE,
      position: 'absolute',
      width: TODAY_DOT_SIZE,
    },
    shownChoiceTodayMark: {
      backgroundColor: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
