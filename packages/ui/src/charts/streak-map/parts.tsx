import { type ReactNode, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import { DAYS_IN_WEEK } from '../../dates-and-times/time-units'
import { addDays, readDayKey } from '../../dates-and-times/week-strip/days'
import { useDirection } from '../../design/direction'
import type { SomeWords } from '../../design/language'
import { useLocale } from '../../design/locale'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { keepFinger } from '../../device/keep-finger'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWeekStart } from '../../hooks/use-week-start'
import { useWords } from '../../hooks/use-words'
import {
  listMapWeeks,
  listMonthStarts,
  type MapWeek,
  readDayFromKey,
  readDayUnderFinger,
  spreadLevels,
} from './weeks'
import { englishWords, type StreakMapWords } from './words'

export type StreakMapSize = 'sm' | 'md' | 'lg'

export interface StreakMapProps {
  days: Readonly<Record<string, number>>
  from?: Date
  to?: Date
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (day: Date) => void
  levels?: readonly number[]
  formatDay?: (day: Date, amount: number | undefined) => string
  words?: SomeWords<StreakMapWords>
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  locale?: string
  size?: StreakMapSize
  label?: string
  style?: StyleProp<ViewStyle>
}

// The sizes of the drawing, which the component's file chooses.
export interface StreakMapMeasures {
  squareSide: number
  gap: number
  namesWidth: number
  // Room around the squares for the focus ring and the chosen day's ring.
  mapRoom: number
}

interface PressedDay {
  day: Date
  row: number
  pageX: number
  pageY: number
}

const WEEKS_BEFORE_MEASURE = 16
const SMALLEST_SLIDE = 6

export function useStreakMap(
  settings: StreakMapProps,
  measures: StreakMapMeasures,
) {
  const {
    days,
    from,
    to,
    value,
    defaultValue = null,
    onValueChange,
    levels,
    formatDay,
    label,
  } = settings
  const words = useWords('streakMap', englishWords, {
    ...settings.words,
    activity: label ?? settings.words?.activity,
  })
  const locale = useLocale(settings.locale)
  const weekStartsOn = useWeekStart(settings.weekStartsOn)
  const isRightToLeft = useDirection() == 'rtl'
  const [chosenDay, setChosenDay] = useOwnValue(value, defaultValue)
  const [width, setWidth] = useState(0)
  const pressed = useRef<PressedDay | null>(null)

  // Newer weeks lie towards the end side, which is leftwards in RTL.
  let endward = 1

  if (isRightToLeft) {
    endward = -1
  }

  const recordedKeys = Object.keys(days).sort()
  const firstDay = from || readDayFromKeys(recordedKeys, 0)
  const lastDay = to || readDayFromKeys(recordedKeys, -1)
  let weeks: MapWeek[] = []

  if (firstDay != null && lastDay != null) {
    weeks = listMapWeeks({ from: firstDay, to: lastDay, weekStartsOn })
  }

  // The newest weeks stay: as many as fit, stretched to fill the width.
  let side = measures.squareSide
  let shownCount = WEEKS_BEFORE_MEASURE

  if (width > 0) {
    const room = width - measures.namesWidth - measures.mapRoom * 2

    shownCount = Math.max(1, Math.floor(room / (side + measures.gap)))

    if (weeks.length >= shownCount) {
      side = room / shownCount - measures.gap
    }
  }

  const cellSide = side + measures.gap
  const shownWeeks = weeks.slice(-shownCount)
  const shownKeys = listDayKeys(shownWeeks)
  const rangeKeys = listDayKeys(weeks)

  const amounts = rangeKeys.map(function toAmount(dayKey) {
    return days[dayKey] || 0
  })
  const activeAmounts = amounts.filter(function isActive(amount) {
    return amount > 0
  })
  const stepLevels = levels || spreadLevels(activeAmounts)
  const summary = words.activeDays(activeAmounts.length)

  const longDate = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
  })

  function describeDay(day: Date) {
    const amount = days[readDayKey(day)]

    if (formatDay != null) {
      return formatDay(day, amount)
    }

    const date = longDate.format(day)

    if (amount == null || Number.isNaN(amount)) {
      return words.noRecordOnDay(date)
    }

    return words.amountOnDay(amount, date)
  }

  let chosenKey = ''
  let line = summary

  if (chosenDay != null && rangeKeys.includes(readDayKey(chosenDay))) {
    chosenKey = readDayKey(chosenDay)
    line = describeDay(chosenDay)
  }

  function chooseDay(day: Date) {
    setChosenDay(day)

    if (onValueChange != null && readDayKey(day) != chosenKey) {
      onValueChange(day)
    }
  }

  // With no chosen day in sight, the first step lands on the newest day.
  function step(daysOn: number) {
    let nextDay = lastDay

    if (chosenDay != null && shownKeys.includes(chosenKey)) {
      nextDay = addDays(chosenDay, daysOn)
    }

    if (nextDay != null && shownKeys.includes(readDayKey(nextDay))) {
      chooseDay(nextDay)
    }
  }

  // A touch beside the squares belongs to no day.
  function forgetLastPress() {
    pressed.current = null

    return false
  }

  function rememberPress(
    { nativeEvent }: GestureResponderEvent,
    day: Date,
    row: number,
  ) {
    const { pageX, pageY } = nativeEvent
    pressed.current = { day, row, pageX, pageY }

    // Looks at the touch and leaves it to the press.
    return false
  }

  // The squares are smaller than a finger. Sliding over them reads one day after
  // the other, so the right one is easy to find.
  function isSlidAcross(event: GestureResponderEvent) {
    if (pressed.current == null) {
      return false
    }

    const across = Math.abs(event.nativeEvent.pageX - pressed.current.pageX)
    const down = Math.abs(event.nativeEvent.pageY - pressed.current.pageY)

    return across > SMALLEST_SLIDE && across > down
  }

  function readDayBelowFinger(event: GestureResponderEvent) {
    if (pressed.current == null) {
      return
    }

    const { day, row, pageX, pageY } = pressed.current
    const slidRight = event.nativeEvent.pageX - pageX
    const slidDown = event.nativeEvent.pageY - pageY

    const nextDay = readDayUnderFinger({
      startDay: day,
      startRow: row,
      columnsOn: Math.round((slidRight * endward) / cellSide),
      rowsOn: Math.round(slidDown / cellSide),
    })
    const nextKey = readDayKey(nextDay)

    if (nextKey != chosenKey && shownKeys.includes(nextKey)) {
      chooseDay(nextDay)
    }
  }

  function handleKeyDown(event: KeyDownEvent) {
    const stepsByKey = new Map([
      ['ArrowLeft', -DAYS_IN_WEEK * endward],
      ['ArrowRight', DAYS_IN_WEEK * endward],
      ['ArrowUp', -1],
      ['ArrowDown', 1],
    ])
    const daysOn = stepsByKey.get(event.nativeEvent.key)

    if (daysOn == null) {
      return
    }

    event.preventDefault()
    step(daysOn)
  }

  function handleScreenReaderAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      step(1)
      return
    }

    step(-1)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const monthName = new Intl.DateTimeFormat(locale, { month: 'short' })
  const weekdayName = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const monthStarts = listMonthStarts(shownWeeks)

  function writeWeekday(row: number) {
    // Every other row has its name. The first of January 2023 was a Sunday.
    if (row == 0 || row == 2 || row == 4) {
      const namedDay = new Date(2023, 0, 1 + weekStartsOn + row)

      return weekdayName.format(namedDay)
    }

    return ''
  }

  // The name of the month that begins in this column.
  function writeMonth(column: number) {
    const monthStart = monthStarts.get(column)

    if (monthStart == null) {
      return null
    }

    return monthName.format(monthStart)
  }

  return {
    days,
    words,
    side,
    cellSide,
    shownWeeks,
    stepLevels,
    summary,
    line,
    chosenKey,
    dayCount: rangeKeys.length,
    chosenPlace: rangeKeys.indexOf(chosenKey),
    chooseDay,
    rememberPress,
    forgetLastPress,
    isSlidAcross,
    readDayBelowFinger,
    handleKeyDown,
    handleScreenReaderAction,
    rememberWidth,
    writeWeekday,
    writeMonth,
  }
}

export type StreakMapState = ReturnType<typeof useStreakMap>

// The page may scroll up and down, sideways the finger reads the days.
const webTouches: ViewStyle = Platform.select({
  web: { ...scrollsUpAndDown, userSelect: 'none' },
  default: {},
})

// The whole map is one control for a screen reader and the arrow keys.
export function StreakMapReader({
  map,
  style,
  gridStyle,
  children,
}: {
  map: StreakMapState
  style: StyleProp<ViewStyle>
  gridStyle: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <View
      accessibilityActions={ADJUST_ACTIONS}
      accessibilityLabel={`${map.words.activity}, ${map.summary}`}
      accessibilityRole="adjustable"
      accessible={true}
      aria-valuemax={map.dayCount}
      aria-valuemin={1}
      aria-valuenow={Math.max(map.chosenPlace + 1, 1)}
      aria-valuetext={map.line}
      onAccessibilityAction={map.handleScreenReaderAction}
      onKeyDown={map.handleKeyDown}
      onMoveShouldSetResponderCapture={map.isSlidAcross}
      onResponderGrant={keepFinger}
      onResponderMove={map.readDayBelowFinger}
      onResponderTerminationRequest={keepTouch}
      onStartShouldSetResponderCapture={map.forgetLastPress}
      style={[style, webTouches]}
      tabIndex={0}
    >
      <View
        accessibilityElementsHidden={true}
        aria-hidden={true}
        importantForAccessibility="no-hide-descendants"
        style={gridStyle}
      >
        {children}
      </View>
    </View>
  )
}

// The whole cell answers a press, also the gap around the square.
export function StreakDayPress({
  map,
  day,
  row,
  style,
  children,
}: {
  map: StreakMapState
  day: Date
  row: number
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <Pressable
      accessible={false}
      onPress={function pickDay() {
        map.chooseDay(day)
      }}
      onStartShouldSetResponderCapture={function rememberDay(event) {
        return map.rememberPress(event, day, row)
      }}
      style={style}
      tabIndex={-1}
      testID={`streak-day-${readDayKey(day)}`}
    >
      {children}
    </Pressable>
  )
}

function keepTouch() {
  return false
}

function listDayKeys(weeks: readonly MapWeek[]) {
  const allDays = weeks.flatMap(function toDays(week) {
    return week.days
  })

  return allDays
    .filter(function isShown(day) {
      return day != null
    })
    .map(readDayKey)
}

function readDayFromKeys(dayKeys: readonly string[], place: number) {
  const dayKey = dayKeys.at(place)

  if (dayKey == null) {
    return null
  }

  return readDayFromKey(dayKey)
}
