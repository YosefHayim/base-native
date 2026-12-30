import { useMemo, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useLanguage,
  useStyles,
} from '../design/design-provider'
import type { WeekStart } from '../design/language'
import { useLocale } from '../design/locale'
import { useSelectionMotion } from '../hooks/use-selection-motion'
import { TravellingMarkRoom, useMarkStop } from '../motion/travelling-mark'
import { Text } from '../words-and-labels/text'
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
import { CalendarRangeBand } from './calendar-range-band'
import {
  canRangeGrow,
  type RangeStretch,
  readRangeStretch,
  readShownDays,
} from './calendar-range-places'

interface CalendarDayGridProps {
  month: Date
  mode: CalendarMode
  selectedDay: Date | null
  selectedSpan: CalendarSpan | null
  showOutsideDays: boolean
  today: Date
  limits: CalendarLimits
  // Not shown any more, it is on its way out.
  isShown: boolean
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
  // While a range grows its band draws the colors, and the day only its number.
  growing?: boolean
}

interface DayOnMarkProps {
  day: Date
  today: boolean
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
  selectedDay: currentDay,
  selectedSpan: currentSpan,
  showOutsideDays,
  today,
  limits,
  isShown,
  createKeyboard,
  onDayPress,
}: CalendarDayGridProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { weekStartsOn } = useLanguage()
  const isLiquid = useSelectionMotion() == 'liquid'
  const weeks = listMonthWeeks(month, showOutsideDays, weekStartsOn)
  const { selectedDay, selectedSpan } = useChoiceOfShownMonth({
    isShown,
    choice: { selectedDay: currentDay, selectedSpan: currentSpan },
  })

  const [isBandGrowing, setIsBandGrowing] = useState(false)
  const stretch = readRangeStretch(weeks, selectedSpan)
  const rangeNumber = useRangeNumber(stretch)
  const hasBand = mode == 'range' && isLiquid && stretch != null

  function showDayOnMark(place: number) {
    const cell = weeks[Math.floor(place / DAYS_IN_WEEK)]?.[place % DAYS_IN_WEEK]

    if (cell == null || cell.kind == 'empty') {
      return null
    }

    return (
      <DayOnMark day={cell.day} today={isSameCalendarDay(cell.day, today)} />
    )
  }

  function showCell(cell: MonthCell) {
    const { day } = cell
    const dayKey = writePeriodKey('days', day)

    if (cell.kind == 'empty') {
      return <View key={dayKey} style={styles.emptyDay} />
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
        growing={hasBand && isBandGrowing}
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
    <TravellingMarkRoom
      inFront={true}
      markStyle={styles.chosenDay}
      radius={design.radiusMedium}
      style={styles.grid}
    >
      {hasBand && (
        <CalendarRangeBand
          key={rangeNumber}
          goal={stretch}
          showDayOnMark={showDayOnMark}
          shownDays={readShownDays(weeks)}
          weekGap={WEEK_GAP}
          onGrowingChange={setIsBandGrowing}
        />
      )}

      <CalendarWeekdays />

      {weeks.map(function showWeek(week) {
        return (
          <View key={String(week[0]?.day)} style={styles.week}>
            {week.map(showCell)}
          </View>
        )
      })}
    </TravellingMarkRoom>
  )
}

interface MonthChoice {
  selectedDay: Date | null
  selectedSpan: CalendarSpan | null
}

interface ChoiceOfMonth {
  isShown: boolean
  choice: MonthChoice
}

// A month on its way out keeps the day it had. The new one comes with its month.
function useChoiceOfShownMonth({ isShown, choice }: ChoiceOfMonth) {
  const [lastChoice, setLastChoice] = useState(choice)

  if (isShown == false) {
    return lastChoice
  }

  const hasChanged =
    lastChoice.selectedDay != choice.selectedDay ||
    lastChoice.selectedSpan != choice.selectedSpan

  if (hasChanged) {
    setLastChoice(choice)
  }

  return choice
}

// Another range gets another number, so it stands at once instead of growing
// out of the one before.
function useRangeNumber(stretch: RangeStretch | null): number {
  const [last, setLast] = useState({ stretch, rangeNumber: 0 })
  const isSame =
    last.stretch?.start == stretch?.start && last.stretch?.end == stretch?.end

  if (isSame) {
    return last.rangeNumber
  }

  let { rangeNumber } = last

  if (canRangeGrow(last.stretch, stretch) == false) {
    rangeNumber += 1
  }

  setLast({ stretch, rangeNumber })

  return rangeNumber
}

// The number of a day once more, as it looks where the mark lies over it.
function DayOnMark({ day, today }: DayOnMarkProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.day}>
      <Text style={[styles.dayLabel, styles.chosenDayLabel]}>
        {String(day.getDate())}
      </Text>
      {today && <View style={[styles.todayMark, styles.chosenTodayMark]} />}
    </View>
  )
}

export function CalendarWeekdays() {
  const styles = useStyles(createStyles)
  const { weekStartsOn } = useLanguage()
  const locale = useLocale()
  const weekdays = useMemo(
    function nameWeekdays() {
      return listWeekdays(locale, weekStartsOn)
    },
    [locale, weekStartsOn],
  )

  return (
    <View style={styles.week}>
      {weekdays.map(function showWeekday(weekday) {
        return (
          <View key={weekday.id} style={styles.weekday}>
            <Text style={styles.weekdayLabel}>{weekday.label}</Text>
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
  growing = false,
  onPress,
  style,
}: CalendarDayProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()
  const isChosen = selected || rangeStart || rangeEnd
  const { stopRef, hasOwnMark } = useMarkStop(
    selected,
    <DayOnMark day={day} today={today} />,
  )
  const isRangeEnd = rangeStart || rangeEnd
  const isFilled = hasOwnMark || (isRangeEnd && growing == false)

  function press() {
    onPress?.()
  }

  return (
    <CalendarCell
      cellRef={stopRef}
      isChosen={isChosen}
      isDisabled={disabled}
      keyboard={keyboard}
      label={writeSpokenDay(day, locale)}
      style={[
        styles.day,
        rangeMiddle && growing == false && styles.middleDay,
        isFilled && styles.chosenDay,
        disabled && styles.disabledDay,
        style,
      ]}
      onPress={press}
    >
      <Text
        style={[
          styles.dayLabel,
          outside && rangeMiddle == false && styles.quietDayLabel,
          disabled && styles.quietDayLabel,
          isFilled && styles.chosenDayLabel,
        ]}
      >
        {String(day.getDate())}
      </Text>
      {today && (
        <View style={[styles.todayMark, isFilled && styles.chosenTodayMark]} />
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

function createStyles(design: Design) {
  const cellSide = design.controlHeight

  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
