import { useMemo } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { CalendarCell, type CellKeyboard } from './calendar-cell'
import {
  type CalendarDayFlags,
  type CalendarMode,
  type CalendarSpan,
  DAYS_IN_WEEK,
  isSameCalendarDay,
  listMonthWeeks,
  type MonthCell,
  readCalendarDayFlags,
} from './calendar-days'
import {
  type CalendarLimits,
  isPeriodAllowed,
  writePeriodKey,
} from './calendar-periods'
import type { Design } from './design'
import { prepareLooks, useLanguage, useLooks } from './design-provider'
import type { WeekStart } from './language'
import { useLocale } from './locale'
import { Text } from './text'

interface CalendarDayGridProps {
  month: Date
  mode: CalendarMode
  selectedDay: Date | null
  selectedSpan: CalendarSpan | null
  showOutsideDays: boolean
  today: Date
  limits: CalendarLimits
  createKeyboard: (date: Date) => CellKeyboard
  onDayPress: (day: Date) => void
}

export interface CalendarDayButtonProps {
  day: Date
  selected?: boolean
  today?: boolean
  outside?: boolean
  rangeStart?: boolean
  rangeEnd?: boolean
  rangeMiddle?: boolean
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface CalendarDayProps extends CalendarDayButtonProps {
  keyboard: CellKeyboard | null
}

const WEEK_GAP = 2

export function readDayGridSize(weekCount: number, design: Design) {
  const rowCount = weekCount + 1

  return {
    height: rowCount * design.controlHeight + weekCount * WEEK_GAP,
    width: DAYS_IN_WEEK * design.controlHeight,
  }
}

export function CalendarDayGrid({
  month,
  mode,
  selectedDay,
  selectedSpan,
  showOutsideDays,
  today,
  limits,
  createKeyboard,
  onDayPress,
}: CalendarDayGridProps) {
  const looks = useLooks(describeLooks)
  const { weekStartsOn } = useLanguage()
  const weeks = listMonthWeeks(month, showOutsideDays, weekStartsOn)

  function showCell(cell: MonthCell) {
    const { day } = cell
    const dayKey = writePeriodKey('days', day)

    if (cell.kind == 'empty') {
      return <View key={dayKey} style={looks.emptyDay} />
    }

    const flags = readCalendarDayFlags({ day, mode, selectedDay, selectedSpan })
    const hasSpanEnd = selectedSpan != null && selectedSpan.to != null

    function press() {
      onDayPress(day)
    }

    return (
      <CalendarDay
        day={day}
        disabled={isPeriodAllowed('days', day, limits) == false}
        key={dayKey}
        keyboard={createKeyboard(day)}
        outside={cell.isOutside}
        rangeEnd={flags.isRangeEnd}
        rangeMiddle={flags.isRangeMiddle}
        rangeStart={flags.isRangeStart}
        selected={flags.isSelected}
        style={pickRangeCorners(flags, hasSpanEnd)}
        today={isSameCalendarDay(day, today)}
        onPress={press}
      />
    )
  }

  return (
    <View style={looks.grid}>
      <CalendarWeekdays />

      {weeks.map(function showWeek(week) {
        return (
          <View key={String(week[0]?.day)} style={looks.week}>
            {week.map(showCell)}
          </View>
        )
      })}
    </View>
  )
}

export function CalendarWeekdays() {
  const looks = useLooks(describeLooks)
  const { weekStartsOn } = useLanguage()
  const locale = useLocale()
  const weekdays = useMemo(
    function nameWeekdays() {
      return listWeekdays(locale, weekStartsOn)
    },
    [locale, weekStartsOn],
  )

  return (
    <View style={looks.week}>
      {weekdays.map(function showWeekday(weekday) {
        return (
          <View key={weekday.id} style={looks.weekday}>
            <Text style={looks.weekdayLabel}>{weekday.label}</Text>
          </View>
        )
      })}
    </View>
  )
}

export function CalendarDay({
  day,
  selected = false,
  today = false,
  outside = false,
  rangeStart = false,
  rangeEnd = false,
  rangeMiddle = false,
  disabled = false,
  keyboard,
  onPress,
  style,
}: CalendarDayProps) {
  const looks = useLooks(describeLooks)
  const locale = useLocale()
  const isChosen = selected || rangeStart || rangeEnd

  function press() {
    onPress?.()
  }

  return (
    <CalendarCell
      isChosen={isChosen}
      isDisabled={disabled}
      keyboard={keyboard}
      label={writeSpokenDay(day, locale)}
      style={[
        looks.day,
        rangeMiddle && looks.middleDay,
        isChosen && looks.chosenDay,
        disabled && looks.disabledDay,
        style,
      ]}
      onPress={press}
    >
      <Text
        style={[
          looks.dayLabel,
          outside && rangeMiddle == false && looks.quietDayLabel,
          disabled && looks.quietDayLabel,
          isChosen && looks.chosenDayLabel,
        ]}
      >
        {String(day.getDate())}
      </Text>
      {today && (
        <View style={[looks.todayMark, isChosen && looks.chosenTodayMark]} />
      )}
    </CalendarCell>
  )
}

// The days of a range touch, so only its two ends keep round corners.
function pickRangeCorners(flags: CalendarDayFlags, hasSpanEnd: boolean) {
  if (flags.isRangeStart && flags.isRangeEnd) {
    return null
  }

  if (flags.isRangeMiddle) {
    return rangeCorners.middle
  }

  if (flags.isRangeEnd) {
    return rangeCorners.end
  }

  if (flags.isRangeStart && hasSpanEnd) {
    return rangeCorners.start
  }

  return null
}

function writeSpokenDay(day: Date, locale: string | undefined): string {
  const formatter = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return formatter.format(day)
}

// The letters above the days: S M T W T F S.
export function listWeekdays(
  locale: string | undefined,
  weekStartsOn: WeekStart,
) {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: 'narrow' })
  const anyMonth = new Date(2024, 0, 1)
  const [firstWeek = []] = listMonthWeeks(anyMonth, true, weekStartsOn)

  return firstWeek.map(function describeWeekday({ day }) {
    return { id: `weekday ${day.getDay()}`, label: formatter.format(day) }
  })
}

const rangeCorners = StyleSheet.create({
  start: {
    borderEndEndRadius: 0,
    borderStartEndRadius: 0,
  },
  middle: {
    borderRadius: 0,
  },
  end: {
    borderEndStartRadius: 0,
    borderStartStartRadius: 0,
  },
})

function describeLooks(design: Design) {
  const cellSide = design.controlHeight

  const looks = StyleSheet.create({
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
    todayMark: {
      backgroundColor: design.primaryInk,
      borderRadius: 2,
      bottom: 5,
      height: 4,
      position: 'absolute',
      width: 4,
    },
    chosenTodayMark: {
      backgroundColor: design.primaryForeground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
