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

import {
  type CalendarMode,
  type CalendarSpan,
  type MonthCell,
  isSameCalendarDay,
  listMonthWeeks,
  pickNextRange,
  readCalendarDayFlags,
  readMonthStart,
  readOpeningMonth,
  shiftMonth,
} from './calendar-logic'
import { theme } from './theme'

const cellSide = theme.controlHeight
const captionBorderWidth = 1

type CalendarCaptionLayout = 'label' | 'dropdown'
type CalendarButtonVariant = 'ghost' | 'default'
type DayFace = 'selected' | 'quiet' | 'plain'
type DayInk = 'selected' | 'outside' | 'plain'

interface WeekdayLabel {
  id: string
  label: string
}

interface DayMarks {
  isSelected: boolean
  isToday: boolean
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

const WEEKDAY_IDS: readonly WeekdayId[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]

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
  defaultLabel: {
    color: theme.primaryForeground,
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
  chevron: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  grid: {
    gap: theme.actionGap,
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

const WEEKDAY_LABELS = listWeekdayLabels()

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

function pickNavPlate(variant: CalendarButtonVariant): ViewStyle {
  switch (variant) {
    case 'ghost':
      return looks.ghostPlate

    case 'default':
      return looks.defaultPlate
  }
}

function pickNavInk(variant: CalendarButtonVariant): TextStyle {
  switch (variant) {
    case 'ghost':
      return looks.ghostLabel

    case 'default':
      return looks.defaultLabel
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

  const isCurrentDay = marks.isToday

  if (isCurrentDay) {
    return 'quiet'
  }

  return 'plain'
}

function pickDayPlate(face: DayFace): ViewStyle {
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

function pickDayLabel(ink: DayInk): TextStyle {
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

interface CalendarNavButtonProps {
  accessibilityLabel: string
  label: string
  onPress: () => void
  variant: CalendarButtonVariant
}

function CalendarNavButton({
  accessibilityLabel,
  label,
  onPress,
  variant,
}: CalendarNavButtonProps) {
  const plate = pickNavPlate(variant)
  const ink = pickNavInk(variant)

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={[looks.navButton, plate]}
    >
      <Text style={[looks.navLabel, ink]}>{label}</Text>
    </Pressable>
  )
}

interface CalendarCaptionLabelProps {
  caption: string
  captionLayout: CalendarCaptionLayout
}

function CalendarCaptionLabel({
  caption,
  captionLayout,
}: CalendarCaptionLabelProps) {
  const isDropdown = captionLayout == 'dropdown'

  if (isDropdown) {
    const dropdownMark = '▾'

    return (
      <View style={looks.dropdownCaption}>
        <Text numberOfLines={1} style={looks.captionLabel}>
          {caption}
        </Text>
        <Text style={looks.chevron}>{dropdownMark}</Text>
      </View>
    )
  }

  return (
    <Text numberOfLines={1} style={looks.captionLabel}>
      {caption}
    </Text>
  )
}

interface CalendarCaptionProps {
  buttonVariant: CalendarButtonVariant
  caption: string
  captionLayout: CalendarCaptionLayout
  onNextPress: () => void
  onPreviousPress: () => void
}

function CalendarCaption({
  buttonVariant,
  caption,
  captionLayout,
  onNextPress,
  onPreviousPress,
}: CalendarCaptionProps) {
  const previousMark = '‹'
  const nextMark = '›'

  return (
    <View style={looks.captionFrame}>
      <CalendarCaptionLabel caption={caption} captionLayout={captionLayout} />

      <View style={looks.navRow}>
        <CalendarNavButton
          accessibilityLabel="Previous month"
          label={previousMark}
          onPress={onPreviousPress}
          variant={buttonVariant}
        />
        <CalendarNavButton
          accessibilityLabel="Next month"
          label={nextMark}
          onPress={onNextPress}
          variant={buttonVariant}
        />
      </View>
    </View>
  )
}

interface CalendarDayButtonProps {
  day: Date
  isSelected?: boolean
  isToday?: boolean
  isOutside?: boolean
  isRangeStart?: boolean
  isRangeEnd?: boolean
  isRangeMiddle?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function CalendarDayButton({
  day,
  isSelected = false,
  isToday = false,
  isOutside = false,
  isRangeStart = false,
  isRangeEnd = false,
  isRangeMiddle = false,
  onPress,
  style,
}: CalendarDayButtonProps) {
  const marks = {
    isSelected,
    isToday,
    isOutside,
    isRangeStart,
    isRangeEnd,
    isRangeMiddle,
  }

  const face = pickDayFace(marks)
  const plate = pickDayPlate(face)
  const ink = pickDayInk(marks)
  const labelLook = pickDayLabel(ink)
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
    </Pressable>
  )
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

function CalendarDayCell({
  day,
  isOutside,
  mode,
  onDayPress,
  selectedDay,
  selectedSpan,
  today,
}: CalendarDayCellProps) {
  const flags = readCalendarDayFlags({
    day,
    mode,
    selectedDay,
    selectedSpan,
  })

  const isToday = isSameCalendarDay(day, today)

  function handleDayPress() {
    onDayPress(day, isOutside)
  }

  return (
    <CalendarDayButton
      day={day}
      isOutside={isOutside}
      isRangeEnd={flags.isRangeEnd}
      isRangeMiddle={flags.isRangeMiddle}
      isRangeStart={flags.isRangeStart}
      isSelected={flags.isSelected}
      isToday={isToday}
      onPress={handleDayPress}
    />
  )
}

function CalendarEmptyDay() {
  return <View style={looks.daySlot} />
}

interface CalendarWeekProps {
  mode: CalendarMode
  onDayPress: (day: Date, isOutside: boolean) => void
  selectedDay: Date | null
  selectedSpan: CalendarSpan | null
  today: Date
  week: readonly MonthCell[]
}

function CalendarWeek({
  mode,
  onDayPress,
  selectedDay,
  selectedSpan,
  today,
  week,
}: CalendarWeekProps) {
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

function readWeekKey(week: readonly MonthCell[]): string {
  const firstCell = week[0]
  const isMissingCell = firstCell == null

  if (isMissingCell) {
    return 'empty-week'
  }

  return readDayKey(firstCell.day)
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
  style: StyleProp<ViewStyle> | undefined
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
  style,
}: CalendarMonthProps) {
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

      <View style={looks.grid}>
        <View style={looks.week}>{WEEKDAY_LABELS.map(showWeekday)}</View>

        {weeks.map(showWeek)}
      </View>
    </View>
  )
}

interface CalendarBaseProps {
  showOutsideDays?: boolean
  captionLayout?: CalendarCaptionLayout
  buttonVariant?: CalendarButtonVariant
  style?: StyleProp<ViewStyle>
}

interface CalendarSingleProps extends CalendarBaseProps {
  mode?: 'single'
  selected?: Date | null
  onSelect?: (day: Date) => void
}

interface CalendarRangeProps extends CalendarBaseProps {
  mode: 'range'
  selected?: CalendarSpan | null
  onSelect?: (span: CalendarSpan) => void
}

type CalendarProps = CalendarSingleProps | CalendarRangeProps

export function Calendar(props: CalendarProps) {
  const buttonVariant = readButtonVariant(props.buttonVariant)
  const captionLayout = readCaptionLayout(props.captionLayout)
  const showOutsideDays = readShowOutsideDays(props.showOutsideDays)
  const isRangeMode = props.mode == 'range'

  if (isRangeMode) {
    return (
      <CalendarMonth
        buttonVariant={buttonVariant}
        captionLayout={captionLayout}
        mode="range"
        onSelectDay={null}
        onSelectSpan={readSpanSelect(props.onSelect)}
        selectedDay={null}
        selectedSpan={readSelectedSpan(props.selected)}
        showOutsideDays={showOutsideDays}
        style={props.style}
      />
    )
  }

  return (
    <CalendarMonth
      buttonVariant={buttonVariant}
      captionLayout={captionLayout}
      mode="single"
      onSelectDay={readDaySelect(props.onSelect)}
      onSelectSpan={null}
      selectedDay={readSelectedDay(props.selected)}
      selectedSpan={null}
      showOutsideDays={showOutsideDays}
      style={props.style}
    />
  )
}
