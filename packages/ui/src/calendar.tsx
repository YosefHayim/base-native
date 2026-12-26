import { type ReactElement, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { ChevronDownMark, ChevronLeftMark, ChevronRightMark } from './marks'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

interface CalendarSpan {
  from: Date | null
  to: Date | null
}

type CalendarMode = 'single' | 'range'

interface EmptyMonthCell {
  kind: 'empty'
  day: Date
}

interface FilledMonthCell {
  kind: 'day'
  day: Date
  isOutside: boolean
}

type MonthCell = EmptyMonthCell | FilledMonthCell

interface MonthParts {
  year: number
  monthIndex: number
  firstWeekday: number
  daysInMonth: number
  daysInPreviousMonth: number
}

interface OutsideDay {
  year: number
  monthIndex: number
  date: number
  showOutsideDays: boolean
}

interface CalendarDayFlags {
  isSelected: boolean
  isRangeStart: boolean
  isRangeEnd: boolean
  isRangeMiddle: boolean
}

interface CalendarDayQuery {
  day: Date
  mode: CalendarMode
  selectedDay: Date | null
  selectedSpan: CalendarSpan | null
}

interface OrderedSpan {
  from: Date
  to: Date | null
}

type CalendarCaptionLayout = 'label' | 'dropdown'
type CalendarButtonVariant = 'ghost' | 'default'
type CalendarNavDirection = 'previous' | 'next'
type DayFace = 'selected' | 'quiet' | 'plain'
type DayInk = 'selected' | 'outside' | 'plain'

interface WeekdayLabel {
  id: string
  label: string
}

interface DayMarks {
  isSelected: boolean
  isOutside: boolean
  isRangeStart: boolean
  isRangeEnd: boolean
  isRangeMiddle: boolean
}

type WeekdayId =
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'

interface CalendarNavButtonProps {
  accessibilityLabel: string
  direction: CalendarNavDirection
  onPress: () => void
  variant: CalendarButtonVariant
}

interface CalendarTodayButtonProps {
  onPress: () => void
}

interface CalendarCaptionLabelProps {
  caption: string
  captionLayout: CalendarCaptionLayout
}

interface CalendarCaptionProps {
  buttonVariant: CalendarButtonVariant
  caption: string
  captionLayout: CalendarCaptionLayout
  onNextPress: () => void
  onPreviousPress: () => void
}

interface CalendarDayButtonProps {
  day: Date
  selected?: boolean
  today?: boolean
  outside?: boolean
  rangeStart?: boolean
  rangeEnd?: boolean
  rangeMiddle?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface CalendarDayCellProps {
  day: Date
  isOutside: boolean
  mode: CalendarMode
  onDayPress: (day: Date, isOutside: boolean) => void
  selectedDay: Date | null
  selectedSpan: CalendarSpan | null
  today: Date
}

interface CalendarWeekProps {
  mode: CalendarMode
  onDayPress: (day: Date, isOutside: boolean) => void
  selectedDay: Date | null
  selectedSpan: CalendarSpan | null
  today: Date
  week: readonly MonthCell[]
}

interface CalendarMonthProps {
  buttonVariant: CalendarButtonVariant
  captionLayout: CalendarCaptionLayout
  mode: CalendarMode
  onSelectDay: ((day: Date) => void) | null
  onSelectSpan: ((span: CalendarSpan) => void) | null
  selectedDay: Date | null
  selectedSpan: CalendarSpan | null
  showOutsideDays: boolean
  showToday: boolean
  style: StyleProp<ViewStyle> | undefined
}

interface CalendarBaseProps {
  showOutsideDays?: boolean
  captionLayout?: CalendarCaptionLayout
  buttonVariant?: CalendarButtonVariant
  showToday?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CalendarSingleProps extends CalendarBaseProps {
  mode?: 'single'
  value?: Date | null
  onValueChange?: (day: Date) => void
}

interface CalendarRangeProps extends CalendarBaseProps {
  mode: 'range'
  value?: CalendarSpan | null
  onValueChange?: (span: CalendarSpan) => void
}

type CalendarProps = CalendarSingleProps | CalendarRangeProps

function CalendarNavButton({
  accessibilityLabel,
  direction,
  onPress,
  variant,
}: CalendarNavButtonProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const plate = pickNavPlate(variant, looks)
  const navColor = pickNavColor(variant, theme)
  const mark = pickNavMark(direction, navColor)

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={[looks.navButton, plate]}
    >
      {mark}
    </Pressable>
  )
}

function CalendarTodayButton({ onPress }: CalendarTodayButtonProps) {
  const looks = useLooks(describeLooks)
  const todayLabel = 'Today'

  return (
    <Pressable
      accessibilityLabel={todayLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={[looks.todayButton, looks.ghostPlate]}
    >
      <Text style={[looks.navLabel, looks.ghostLabel]}>{todayLabel}</Text>
    </Pressable>
  )
}

function createTodayButton(
  showToday: boolean,
  onTodayPress: () => void,
): ReactElement | null {
  const isHidden = showToday == false

  if (isHidden) {
    return null
  }

  return <CalendarTodayButton onPress={onTodayPress} />
}

function CalendarCaptionLabel({
  caption,
  captionLayout,
}: CalendarCaptionLabelProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const isDropdown = captionLayout == 'dropdown'

  if (isDropdown) {
    return (
      <View style={looks.dropdownCaption}>
        <Text numberOfLines={1} style={looks.captionLabel}>
          {caption}
        </Text>
        <ChevronDownMark color={theme.mutedForeground} />
      </View>
    )
  }

  return (
    <Text numberOfLines={1} style={looks.captionLabel}>
      {caption}
    </Text>
  )
}

function CalendarCaption({
  buttonVariant,
  caption,
  captionLayout,
  onNextPress,
  onPreviousPress,
}: CalendarCaptionProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.captionFrame}>
      <CalendarCaptionLabel caption={caption} captionLayout={captionLayout} />

      <View style={looks.navRow}>
        <CalendarNavButton
          accessibilityLabel="Previous month"
          direction="previous"
          onPress={onPreviousPress}
          variant={buttonVariant}
        />
        <CalendarNavButton
          accessibilityLabel="Next month"
          direction="next"
          onPress={onNextPress}
          variant={buttonVariant}
        />
      </View>
    </View>
  )
}

export function CalendarDayButton({
  day,
  selected: isSelected = false,
  today: isToday = false,
  outside: isOutside = false,
  rangeStart: isRangeStart = false,
  rangeEnd: isRangeEnd = false,
  rangeMiddle: isRangeMiddle = false,
  onPress,
  style,
}: CalendarDayButtonProps) {
  const looks = useLooks(describeLooks)
  const marks = {
    isSelected,
    isOutside,
    isRangeStart,
    isRangeEnd,
    isRangeMiddle,
  }

  const face = pickDayFace(marks)
  const plate = pickDayPlate(face, looks)
  const ink = pickDayInk(marks)
  const labelLook = pickDayLabel(ink, looks)
  const isChosen = readIsDayChosen(marks)

  const dayNumber = String(day.getDate())
  const accessibilityLabel = readDayAccessibilityLabel(day)

  function handleDayPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      onPress={handleDayPress}
      style={[looks.dayButton, plate, style]}
    >
      <Text style={[looks.dayLabel, labelLook]}>{dayNumber}</Text>
      {isToday && (
        <View style={[looks.todayMark, isChosen && looks.todayMarkChosen]} />
      )}
    </Pressable>
  )
}

function CalendarDayCell({
  day,
  isOutside,
  mode,
  onDayPress,
  selectedDay,
  selectedSpan,
  today,
}: CalendarDayCellProps) {
  const looks = useLooks(describeLooks)
  const flags = readCalendarDayFlags({
    day,
    mode,
    selectedDay,
    selectedSpan,
  })

  const isToday = isSameCalendarDay(day, today)
  const bandLook = pickRangeBand(flags, selectedSpan, looks)

  function handleDayPress() {
    onDayPress(day, isOutside)
  }

  return (
    <CalendarDayButton
      style={bandLook}
      day={day}
      outside={isOutside}
      rangeEnd={flags.isRangeEnd}
      rangeMiddle={flags.isRangeMiddle}
      rangeStart={flags.isRangeStart}
      selected={flags.isSelected}
      today={isToday}
      onPress={handleDayPress}
    />
  )
}

function CalendarEmptyDay() {
  const looks = useLooks(describeLooks)

  return <View style={looks.daySlot} />
}

function CalendarWeek({
  mode,
  onDayPress,
  selectedDay,
  selectedSpan,
  today,
  week,
}: CalendarWeekProps) {
  const looks = useLooks(describeLooks)

  function showMonthCell(cell: MonthCell): ReactElement {
    switch (cell.kind) {
      case 'empty':
        return <CalendarEmptyDay key={readDayKey(cell.day)} />

      case 'day':
        return (
          <CalendarDayCell
            day={cell.day}
            isOutside={cell.isOutside}
            key={readDayKey(cell.day)}
            mode={mode}
            onDayPress={onDayPress}
            selectedDay={selectedDay}
            selectedSpan={selectedSpan}
            today={today}
          />
        )
    }
  }

  return <View style={looks.week}>{week.map(showMonthCell)}</View>
}

function CalendarMonth({
  buttonVariant,
  captionLayout,
  mode,
  onSelectDay,
  onSelectSpan,
  selectedDay,
  selectedSpan,
  showOutsideDays,
  showToday,
  style,
}: CalendarMonthProps) {
  const looks = useLooks(describeLooks)
  const today = new Date()
  const openingMonth = readOpeningMonth(selectedDay, selectedSpan, today)

  const [visibleMonth, setVisibleMonth] = useState(openingMonth)

  const weeks = listMonthWeeks(visibleMonth, showOutsideDays)
  const caption = readMonthCaption(visibleMonth)

  function handlePreviousPress() {
    const previousMonth = shiftMonth(visibleMonth, 'previous')

    setVisibleMonth(previousMonth)
  }

  function handleNextPress() {
    const nextMonth = shiftMonth(visibleMonth, 'next')

    setVisibleMonth(nextMonth)
  }

  function selectTodaySpan() {
    const isMissingPress = onSelectSpan == null

    if (isMissingPress) {
      return
    }

    onSelectSpan({ from: today, to: today })
  }

  function selectTodayDay() {
    const isMissingPress = onSelectDay == null

    if (isMissingPress) {
      return
    }

    onSelectDay(today)
  }

  function handleTodayPress() {
    const todayMonth = readMonthStart(today)

    setVisibleMonth(todayMonth)

    const isRangeMode = mode == 'range'

    if (isRangeMode) {
      selectTodaySpan()
      return
    }

    selectTodayDay()
  }

  function moveToOutsideMonth(day: Date, isOutside: boolean) {
    const isInsideMonth = isOutside == false

    if (isInsideMonth) {
      return
    }

    const outsideMonth = readMonthStart(day)

    setVisibleMonth(outsideMonth)
  }

  function selectRangeDay(day: Date) {
    const nextSpan = pickNextRange(selectedSpan, day)
    const isMissingPress = onSelectSpan == null

    if (isMissingPress) {
      return
    }

    onSelectSpan(nextSpan)
  }

  function selectSingleDay(day: Date) {
    const isMissingPress = onSelectDay == null

    if (isMissingPress) {
      return
    }

    onSelectDay(day)
  }

  function selectPressedDay(day: Date, isOutside: boolean) {
    moveToOutsideMonth(day, isOutside)

    const isRangeMode = mode == 'range'

    if (isRangeMode) {
      selectRangeDay(day)
      return
    }

    selectSingleDay(day)
  }

  function showWeekday(weekday: WeekdayLabel) {
    return (
      <View key={weekday.id} style={looks.weekdayCell}>
        <Text style={looks.weekdayLabel}>{weekday.label}</Text>
      </View>
    )
  }

  function showWeek(week: readonly MonthCell[]) {
    const weekKey = readWeekKey(week)

    return (
      <CalendarWeek
        key={weekKey}
        mode={mode}
        onDayPress={selectPressedDay}
        selectedDay={selectedDay}
        selectedSpan={selectedSpan}
        today={today}
        week={week}
      />
    )
  }

  return (
    <View accessibilityLabel={caption} style={[looks.month, style]}>
      <CalendarCaption
        buttonVariant={buttonVariant}
        caption={caption}
        captionLayout={captionLayout}
        onNextPress={handleNextPress}
        onPreviousPress={handlePreviousPress}
      />

      {createTodayButton(showToday, handleTodayPress)}

      <View style={looks.grid}>
        <View style={looks.week}>{WEEKDAY_LABELS.map(showWeekday)}</View>

        {weeks.map(showWeek)}
      </View>
    </View>
  )
}

export function Calendar(props: CalendarProps) {
  const entrance = props.entrance ?? 'rise'
  const buttonVariant = readButtonVariant(props.buttonVariant)
  const captionLayout = readCaptionLayout(props.captionLayout)
  const showOutsideDays = readShowOutsideDays(props.showOutsideDays)
  const showToday = readShowToday(props.showToday)
  const isRangeMode = props.mode == 'range'

  if (isRangeMode) {
    return (
      <Entrance preset={entrance}>
        <CalendarMonth
          buttonVariant={buttonVariant}
          captionLayout={captionLayout}
          mode="range"
          onSelectDay={null}
          onSelectSpan={readSpanSelect(props.onValueChange)}
          selectedDay={null}
          selectedSpan={readSelectedSpan(props.value)}
          showOutsideDays={showOutsideDays}
          showToday={showToday}
          style={props.style}
        />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <CalendarMonth
        buttonVariant={buttonVariant}
        captionLayout={captionLayout}
        mode="single"
        onSelectDay={readDaySelect(props.onValueChange)}
        onSelectSpan={null}
        selectedDay={readSelectedDay(props.value)}
        selectedSpan={null}
        showOutsideDays={showOutsideDays}
        showToday={showToday}
        style={props.style}
      />
    </Entrance>
  )
}

const captionBorderWidth = 1

function describeLooks(theme: Theme) {
  const cellSide = theme.controlHeight

  const looks = StyleSheet.create({
    month: {
      alignSelf: 'flex-start',
      gap: theme.dialogGap,
    },
    captionFrame: {
      alignItems: 'center',
      height: cellSide,
      justifyContent: 'center',
      paddingHorizontal: cellSide,
      position: 'relative',
    },
    navRow: {
      alignItems: 'center',
      end: 0,
      flexDirection: 'row',
      height: cellSide,
      justifyContent: 'space-between',
      position: 'absolute',
      start: 0,
      top: 0,
    },
    navButton: {
      alignItems: 'center',
      borderRadius: theme.radiusMedium,
      height: cellSide,
      justifyContent: 'center',
      width: cellSide,
    },
    todayButton: {
      alignItems: 'center',
      alignSelf: 'center',
      borderRadius: theme.radiusMedium,
      height: cellSide,
      justifyContent: 'center',
      paddingHorizontal: theme.buttonPaddingExtraSmall,
    },
    ghostPlate: {
      backgroundColor: theme.transparent,
    },
    defaultPlate: {
      backgroundColor: theme.primary,
    },
    navLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    ghostLabel: {
      color: theme.foreground,
    },
    captionLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    dropdownCaption: {
      alignItems: 'center',
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      borderWidth: captionBorderWidth,
      flexDirection: 'row',
      gap: theme.captionGap,
      height: theme.controlHeightSmall,
      paddingHorizontal: theme.buttonPaddingExtraSmall,
    },
    grid: {
      gap: 2,
    },
    week: {
      flexDirection: 'row',
    },
    weekdayCell: {
      alignItems: 'center',
      height: cellSide,
      justifyContent: 'center',
      overflow: 'hidden',
      width: cellSide,
    },
    weekdayLabel: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    daySlot: {
      height: cellSide,
      width: cellSide,
    },
    dayButton: {
      alignItems: 'center',
      borderRadius: theme.radiusMedium,
      height: cellSide,
      justifyContent: 'center',
      width: cellSide,
    },
    rangeStart: {
      borderEndEndRadius: 0,
      borderStartEndRadius: 0,
    },
    rangeMiddle: {
      borderRadius: 0,
    },
    rangeEnd: {
      borderEndStartRadius: 0,
      borderStartStartRadius: 0,
    },
    todayMark: {
      backgroundColor: theme.primaryInk,
      borderRadius: 2,
      bottom: 5,
      height: 4,
      position: 'absolute',
      width: 4,
    },
    todayMarkChosen: {
      backgroundColor: theme.primaryForeground,
    },
    selectedPlate: {
      backgroundColor: theme.primary,
    },
    quietPlate: {
      backgroundColor: theme.secondary,
    },
    plainPlate: {
      backgroundColor: theme.transparent,
    },
    dayLabel: {
      fontSize: theme.labelSize,
    },
    selectedLabel: {
      color: theme.primaryForeground,
    },
    outsideLabel: {
      color: theme.mutedForeground,
    },
    plainLabel: {
      color: theme.foreground,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function listNumbers(count: number, first: number): readonly number[] {
  const isNone = count == 0

  if (isNone) {
    return []
  }

  const nextCount = count - 1
  const nextFirst = first + 1
  const rest = listNumbers(nextCount, nextFirst)

  return [first, ...rest]
}

function readDayStamp(day: Date): number {
  const monthWidth = 12
  const dayWidth = 31
  const yearPart = day.getFullYear() * monthWidth * dayWidth
  const monthPart = day.getMonth() * dayWidth

  return yearPart + monthPart + day.getDate()
}

export function isSameCalendarDay(left: Date, right: Date): boolean {
  return readDayStamp(left) == readDayStamp(right)
}

function isDayBefore(left: Date, right: Date): boolean {
  return readDayStamp(left) < readDayStamp(right)
}

export function readMonthStart(day: Date): Date {
  return new Date(day.getFullYear(), day.getMonth(), 1)
}

export function shiftMonth(month: Date, step: 'previous' | 'next'): Date {
  const year = month.getFullYear()
  const monthIndex = month.getMonth()

  switch (step) {
    case 'previous':
      return new Date(year, monthIndex - 1, 1)

    case 'next':
      return new Date(year, monthIndex + 1, 1)
  }
}

function readMonthParts(month: Date): MonthParts {
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const firstWeekday = new Date(year, monthIndex, 1).getDay()
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const daysInPreviousMonth = new Date(year, monthIndex, 0).getDate()

  return {
    year,
    monthIndex,
    firstWeekday,
    daysInMonth,
    daysInPreviousMonth,
  }
}

function createOutsideCell(outsideDay: OutsideDay): MonthCell {
  const day = new Date(outsideDay.year, outsideDay.monthIndex, outsideDay.date)
  const isHidden = outsideDay.showOutsideDays == false

  if (isHidden) {
    return { kind: 'empty', day }
  }

  return { kind: 'day', day, isOutside: true }
}

function listLeadingCells(
  parts: MonthParts,
  showOutsideDays: boolean,
): readonly MonthCell[] {
  const slots = listNumbers(parts.firstWeekday, FIRST_INDEX)

  function createLeading(slot: number): MonthCell {
    const date = parts.daysInPreviousMonth - parts.firstWeekday + slot + 1

    return createOutsideCell({
      year: parts.year,
      monthIndex: parts.monthIndex - 1,
      date,
      showOutsideDays,
    })
  }

  return slots.map(createLeading)
}

function listInMonthDays(parts: MonthParts): readonly MonthCell[] {
  const dates = listNumbers(parts.daysInMonth, FIRST_DATE)

  function createInMonthDay(date: number): MonthCell {
    const day = new Date(parts.year, parts.monthIndex, date)

    return { kind: 'day', day, isOutside: false }
  }

  return dates.map(createInMonthDay)
}

function listTrailingCells(
  placedCount: number,
  parts: MonthParts,
  showOutsideDays: boolean,
): readonly MonthCell[] {
  const remainder = placedCount % WEEK_LENGTH
  const isRowComplete = remainder == 0

  if (isRowComplete) {
    return []
  }

  const trailingCount = WEEK_LENGTH - remainder
  const slots = listNumbers(trailingCount, FIRST_DATE)

  function createTrailing(slot: number): MonthCell {
    return createOutsideCell({
      year: parts.year,
      monthIndex: parts.monthIndex + 1,
      date: slot,
      showOutsideDays,
    })
  }

  return slots.map(createTrailing)
}

function listMonthCells(
  month: Date,
  showOutsideDays: boolean,
): readonly MonthCell[] {
  const parts = readMonthParts(month)
  const leading = listLeadingCells(parts, showOutsideDays)
  const monthDays = listInMonthDays(parts)
  const placed = [...leading, ...monthDays]
  const trailing = listTrailingCells(placed.length, parts, showOutsideDays)

  return [...placed, ...trailing]
}

function groupIntoWeeks(
  cells: readonly MonthCell[],
): readonly (readonly MonthCell[])[] {
  const weekCount = cells.length / WEEK_LENGTH
  const weekIndexes = listNumbers(weekCount, FIRST_INDEX)

  function createWeek(weekIndex: number): readonly MonthCell[] {
    const start = weekIndex * WEEK_LENGTH
    const end = start + WEEK_LENGTH

    return cells.slice(start, end)
  }

  return weekIndexes.map(createWeek)
}

export function listMonthWeeks(
  month: Date,
  showOutsideDays: boolean,
): readonly (readonly MonthCell[])[] {
  const cells = listMonthCells(month, showOutsideDays)

  return groupIntoWeeks(cells)
}

function orderSpanEnds(from: Date, to: Date): CalendarSpan {
  const isReversed = isDayBefore(to, from)

  if (isReversed) {
    return { from: to, to: from }
  }

  return { from, to }
}

export function pickNextRange(
  span: CalendarSpan | null,
  pressedDay: Date,
): CalendarSpan {
  const isMissingSpan = span == null

  if (isMissingSpan) {
    return { from: pressedDay, to: null }
  }

  const spanFrom = span.from
  const isMissingFrom = spanFrom == null

  if (isMissingFrom) {
    return { from: pressedDay, to: null }
  }

  const spanTo = span.to
  const isMissingTo = spanTo == null

  if (isMissingTo) {
    return orderSpanEnds(spanFrom, pressedDay)
  }

  return { from: pressedDay, to: null }
}

function createBlankFlags(): CalendarDayFlags {
  return {
    isSelected: false,
    isRangeStart: false,
    isRangeEnd: false,
    isRangeMiddle: false,
  }
}

function readOrderedSpan(span: CalendarSpan | null): OrderedSpan | null {
  const isMissingSpan = span == null

  if (isMissingSpan) {
    return null
  }

  const spanFrom = span.from
  const isMissingFrom = spanFrom == null

  if (isMissingFrom) {
    return null
  }

  const spanTo = span.to
  const isMissingTo = spanTo == null

  if (isMissingTo) {
    return { from: spanFrom, to: null }
  }

  const isReversed = isDayBefore(spanTo, spanFrom)

  if (isReversed) {
    return { from: spanTo, to: spanFrom }
  }

  return { from: spanFrom, to: spanTo }
}

function readSingleFlags(
  day: Date,
  selectedDay: Date | null,
): CalendarDayFlags {
  const isMissingDay = selectedDay == null

  if (isMissingDay) {
    return createBlankFlags()
  }

  return {
    isSelected: isSameCalendarDay(day, selectedDay),
    isRangeStart: false,
    isRangeEnd: false,
    isRangeMiddle: false,
  }
}

function readIsMiddle(isAfterStart: boolean, isBeforeEnd: boolean): boolean {
  const isNotAfterStart = isAfterStart == false

  if (isNotAfterStart) {
    return false
  }

  return isBeforeEnd
}

function readRangeFlags(
  day: Date,
  selectedSpan: CalendarSpan | null,
): CalendarDayFlags {
  const ordered = readOrderedSpan(selectedSpan)
  const isMissingSpan = ordered == null

  if (isMissingSpan) {
    return createBlankFlags()
  }

  const isStart = isSameCalendarDay(day, ordered.from)
  const orderedTo = ordered.to
  const isMissingEnd = orderedTo == null

  if (isMissingEnd) {
    return {
      isSelected: false,
      isRangeStart: isStart,
      isRangeEnd: false,
      isRangeMiddle: false,
    }
  }

  const isEnd = isSameCalendarDay(day, orderedTo)
  const isAfterStart = isDayBefore(ordered.from, day)
  const isBeforeEnd = isDayBefore(day, orderedTo)
  const isMiddle = readIsMiddle(isAfterStart, isBeforeEnd)

  return {
    isSelected: false,
    isRangeStart: isStart,
    isRangeEnd: isEnd,
    isRangeMiddle: isMiddle,
  }
}

export function readCalendarDayFlags(
  query: CalendarDayQuery,
): CalendarDayFlags {
  switch (query.mode) {
    case 'single':
      return readSingleFlags(query.day, query.selectedDay)

    case 'range':
      return readRangeFlags(query.day, query.selectedSpan)
  }
}

export function readOpeningMonth(
  selectedDay: Date | null,
  selectedSpan: CalendarSpan | null,
  today: Date,
): Date {
  const hasSelectedDay = selectedDay != null

  if (hasSelectedDay) {
    return readMonthStart(selectedDay)
  }

  const hasSpan = selectedSpan != null

  if (hasSpan == false) {
    return readMonthStart(today)
  }

  const spanFrom = selectedSpan.from
  const hasFrom = spanFrom != null

  if (hasFrom == false) {
    return readMonthStart(today)
  }

  return readMonthStart(spanFrom)
}

function listWeekdayLabels(): readonly WeekdayLabel[] {
  const sundayYear = 2024
  const sundayMonthIndex = 0
  const sundayDate = 7

  const weekdayFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: 'narrow',
  })

  function readWeekdayLabel(weekdayId: WeekdayId): WeekdayLabel {
    const offset = WEEKDAY_IDS.indexOf(weekdayId)
    const day = new Date(sundayYear, sundayMonthIndex, sundayDate + offset)
    const label = weekdayFormatter.format(day)

    return { id: weekdayId, label }
  }

  return WEEKDAY_IDS.map(readWeekdayLabel)
}

function readMonthCaption(month: Date): string {
  const captionFormatter = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  })

  return captionFormatter.format(month)
}

function readDayKey(day: Date): string {
  const year = day.getFullYear()
  const monthIndex = day.getMonth()
  const date = day.getDate()

  return `${year}-${monthIndex}-${date}`
}

function readDayAccessibilityLabel(day: Date): string {
  const dayFormatter = new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return dayFormatter.format(day)
}

function pickNavPlate(variant: CalendarButtonVariant, looks: Looks): ViewStyle {
  switch (variant) {
    case 'ghost':
      return looks.ghostPlate

    case 'default':
      return looks.defaultPlate
  }
}

function pickNavColor(variant: CalendarButtonVariant, theme: Theme): string {
  switch (variant) {
    case 'ghost':
      return theme.foreground

    case 'default':
      return theme.primaryForeground
  }
}

function pickNavMark(
  direction: CalendarNavDirection,
  color: string,
): ReactElement {
  switch (direction) {
    case 'previous':
      return <ChevronLeftMark color={color} />

    case 'next':
      return <ChevronRightMark color={color} />
  }
}

function pickDayFace(marks: DayMarks): DayFace {
  const isStart = marks.isRangeStart

  if (isStart) {
    return 'selected'
  }

  const isEnd = marks.isRangeEnd

  if (isEnd) {
    return 'selected'
  }

  const isMiddle = marks.isRangeMiddle

  if (isMiddle) {
    return 'quiet'
  }

  const isChosen = marks.isSelected

  if (isChosen) {
    return 'selected'
  }

  return 'plain'
}

function pickRangeBand(
  flags: CalendarDayFlags,
  selectedSpan: CalendarSpan | null,
  looks: Looks,
): ViewStyle | null {
  const isOneDay = flags.isRangeStart && flags.isRangeEnd

  if (isOneDay) {
    return null
  }

  if (flags.isRangeMiddle) {
    return looks.rangeMiddle
  }

  if (flags.isRangeEnd) {
    return looks.rangeEnd
  }

  const hasChosenEnd = selectedSpan != null && selectedSpan.to != null

  if (flags.isRangeStart && hasChosenEnd) {
    return looks.rangeStart
  }

  return null
}

function pickDayPlate(face: DayFace, looks: Looks): ViewStyle {
  switch (face) {
    case 'selected':
      return looks.selectedPlate

    case 'quiet':
      return looks.quietPlate

    case 'plain':
      return looks.plainPlate
  }
}

function pickDayInk(marks: DayMarks): DayInk {
  const isStart = marks.isRangeStart

  if (isStart) {
    return 'selected'
  }

  const isEnd = marks.isRangeEnd

  if (isEnd) {
    return 'selected'
  }

  const isChosen = marks.isSelected

  if (isChosen) {
    return 'selected'
  }

  const isMiddle = marks.isRangeMiddle

  if (isMiddle) {
    return 'plain'
  }

  const isOutsideDay = marks.isOutside

  if (isOutsideDay) {
    return 'outside'
  }

  return 'plain'
}

function pickDayLabel(ink: DayInk, looks: Looks): TextStyle {
  switch (ink) {
    case 'selected':
      return looks.selectedLabel

    case 'outside':
      return looks.outsideLabel

    case 'plain':
      return looks.plainLabel
  }
}

function readIsDayChosen(marks: DayMarks): boolean {
  const isStart = marks.isRangeStart

  if (isStart) {
    return true
  }

  const isEnd = marks.isRangeEnd

  if (isEnd) {
    return true
  }

  return marks.isSelected
}

function readButtonVariant(
  buttonVariant: CalendarButtonVariant | undefined,
): CalendarButtonVariant {
  const isMissing = buttonVariant == null

  if (isMissing) {
    return 'ghost'
  }

  return buttonVariant
}

function readCaptionLayout(
  captionLayout: CalendarCaptionLayout | undefined,
): CalendarCaptionLayout {
  const isMissing = captionLayout == null

  if (isMissing) {
    return 'label'
  }

  return captionLayout
}

function readShowOutsideDays(showOutsideDays: boolean | undefined): boolean {
  const isMissing = showOutsideDays == null

  if (isMissing) {
    return true
  }

  return showOutsideDays
}

function readShowToday(showToday: boolean | undefined): boolean {
  const isMissing = showToday == null

  if (isMissing) {
    return false
  }

  return showToday
}

function readSelectedDay(selected: Date | null | undefined): Date | null {
  const isMissing = selected == null

  if (isMissing) {
    return null
  }

  return selected
}

function readSelectedSpan(
  selected: CalendarSpan | null | undefined,
): CalendarSpan | null {
  const isMissing = selected == null

  if (isMissing) {
    return null
  }

  return selected
}

function readDaySelect(
  onSelect: ((day: Date) => void) | undefined,
): ((day: Date) => void) | null {
  const isMissing = onSelect == null

  if (isMissing) {
    return null
  }

  return onSelect
}

function readSpanSelect(
  onSelect: ((span: CalendarSpan) => void) | undefined,
): ((span: CalendarSpan) => void) | null {
  const isMissing = onSelect == null

  if (isMissing) {
    return null
  }

  return onSelect
}

function readWeekKey(week: readonly MonthCell[]): string {
  const firstCell = week[0]
  const isMissingCell = firstCell == null

  if (isMissingCell) {
    return 'empty-week'
  }

  return readDayKey(firstCell.day)
}

const WEEK_LENGTH = 7
const FIRST_INDEX = 0
const FIRST_DATE = 1

const WEEKDAY_IDS: readonly WeekdayId[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]

const WEEKDAY_LABELS = listWeekdayLabels()

prepareLooks(describeLooks)
