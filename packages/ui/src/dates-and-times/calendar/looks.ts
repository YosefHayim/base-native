// The looks that calendar.tsx gives to the pieces of its calendar.
import { createContext, useContext } from 'react'
import type { TextStyle, ViewStyle } from 'react-native'

interface ArrowLook {
  color: string
}

export interface CalendarLooks {
  room: ViewStyle
  todayButton: ViewStyle
  disabledTodayButton: ViewStyle
  todayLabel: TextStyle
  caption: ViewStyle
  title: ViewStyle
  framedTitle: ViewStyle
  hoveredTitle: ViewStyle
  pressedTitle: ViewStyle
  titleLabel: TextStyle
  titleArrow: ArrowLook
  turnButton: ViewStyle
  filledTurnButton: ViewStyle
  disabledTurnButton: ViewStyle
  turnArrow: ArrowLook
  filledTurnArrow: ArrowLook
  grid: ViewStyle
  week: ViewStyle
  weekday: ViewStyle
  weekdayLabel: TextStyle
  emptyDay: ViewStyle
  day: ViewStyle
  middleDay: ViewStyle
  chosenDay: ViewStyle
  disabledDay: ViewStyle
  dayLabel: TextStyle
  quietDayLabel: TextStyle
  chosenDayLabel: TextStyle
  todayMark: ViewStyle
  chosenTodayMark: ViewStyle
  growingDays: ViewStyle
  growingEnd: ViewStyle
  growingRoundStart: ViewStyle
  growingRoundEnd: ViewStyle
  choiceRow: ViewStyle
  choice: ViewStyle
  shownChoice: ViewStyle
  disabledChoice: ViewStyle
  choiceLabel: TextStyle
  disabledChoiceLabel: TextStyle
  shownChoiceLabel: TextStyle
  choiceTodayMark: ViewStyle
  shownChoiceTodayMark: ViewStyle
}

export const SharedCalendarLooks = createContext<CalendarLooks | null>(null)

export function useCalendarLooks() {
  const looks = useContext(SharedCalendarLooks)

  if (looks == null) {
    throw new Error('A piece of the calendar is used outside a Calendar.')
  }

  return looks
}
