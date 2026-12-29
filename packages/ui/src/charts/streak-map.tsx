import { useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import {
  addDays,
  DAYS_IN_WEEK,
  readDayKey,
} from '../dates-and-times/week-strip-days'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { useLocale } from '../design/locale'
import { Text } from '../design/text'
import { scrollsUpAndDown } from '../device/web-touches'
import { useWeekStart } from '../hooks/use-week-start'
import { useWords } from '../hooks/use-words'
import {
  listMapWeeks,
  listMonthStarts,
  type MapWeek,
  pickStep,
  readDayFromKey,
  readDayUnderFinger,
  spreadLevels,
} from './streak-map-weeks'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    streakMap: StreakMapWords
  }
}

interface StreakMapWords {
  noRecordOnDay: (date: string) => string
  amountOnDay: (amount: number, date: string) => string
  activeDays: (count: number) => string
  lessActivity: string
  moreActivity: string
  activity: string
}

const englishWords = {
  noRecordOnDay(date: string) {
    return `No record on ${date}`
  },
  amountOnDay(amount: number, date: string) {
    return `${amount} on ${date}`
  },
  activeDays(count: number) {
    if (count == 1) {
      return '1 active day'
    }

    return `${count} active days`
  },
  lessActivity: 'Less',
  moreActivity: 'More',
  // Only heard, with a screen reader.
  activity: 'Activity',
}

type StreakMapSize = 'sm' | 'md' | 'lg'

interface StreakMapProps {
  days: Readonly<Record<string, number>>
  from?: Date
  to?: Date
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (day: Date) => void
  levels?: readonly number[]
  formatDay?: (day: Date, amount: number | undefined) => string
  formatSummary?: (activeDays: number) => string
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  locale?: string
  size?: StreakMapSize
  label?: string
  lessLabel?: string
  moreLabel?: string
  style?: StyleProp<ViewStyle>
}

interface SquareProps {
  side: number
  amount: number | undefined
  levels: readonly number[]
  isChosen?: boolean
}

interface PressedDay {
  day: Date
  row: number
  pageX: number
  pageY: number
}

const SQUARE_SIDES = { sm: 10, md: 14, lg: 18 }
const GAP = 3
const NAMES_WIDTH = 30
const WEEKS_BEFORE_MEASURE = 16
// How much of the brand each step holds, from a little to the most.
const STEP_STRENGTHS = [0.2, 0.36, 0.52, 0.72, 1]
// Room around the squares for the focus ring and the chosen day's ring.
const MAP_ROOM = 4
// One amount for each step, so the key shows every step once.
const LEGEND_AMOUNTS = [0, 1, 2, 3, 4, 5]
const LEGEND_LEVELS = [2, 3, 4, 5]
const SMALLEST_SLIDE = 6

export function StreakMap({
  days,
  from,
  to,
  value,
  defaultValue = null,
  onValueChange,
  levels,
  formatDay,
  formatSummary,
  weekStartsOn: ownWeekStart,
  locale: ownLocale,
  size = 'md',
  label,
  lessLabel,
  moreLabel,
  style,
}: StreakMapProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('streakMap', englishWords, {
    activeDays: formatSummary,
    activity: label,
    lessActivity: lessLabel,
    moreActivity: moreLabel,
  })
  const locale = useLocale(ownLocale)
  const weekStartsOn = useWeekStart(ownWeekStart)
  const isRightToLeft = useDirection() == 'rtl'
  const [storedDay, setStoredDay] = useState(defaultValue)
  const [width, setWidth] = useState(0)
  const pressed = useRef<PressedDay | null>(null)

  // Newer weeks lie towards the end side, which is leftwards in RTL.
  let endward = 1

  if (isRightToLeft) {
    endward = -1
  }

  let chosenDay = storedDay

  if (value !== undefined) {
    chosenDay = value
  }

  const recordedKeys = Object.keys(days).sort()
  const firstDay = from || readDayFromKeys(recordedKeys, 0)
  const lastDay = to || readDayFromKeys(recordedKeys, -1)
  let weeks: MapWeek[] = []

  if (firstDay != null && lastDay != null) {
    weeks = listMapWeeks({ from: firstDay, to: lastDay, weekStartsOn })
  }

  // The newest weeks stay: as many as fit, stretched to fill the width.
  let side: number = SQUARE_SIDES[size]
  let shownCount = WEEKS_BEFORE_MEASURE

  if (width > 0) {
    const room = width - NAMES_WIDTH - MAP_ROOM * 2

    shownCount = Math.max(1, Math.floor(room / (side + GAP)))

    if (weeks.length >= shownCount) {
      side = room / shownCount - GAP
    }
  }

  const cellSide = side + GAP
  const shownWeeks = weeks.slice(-shownCount)
  const shownKeys = shownWeeks
    .flatMap(function toDays(week) {
      return week.days
    })
    .filter(function isShown(day) {
      return day != null
    })
    .map(readDayKey)

  const allDays = weeks.flatMap(function toDays(week) {
    return week.days
  })
  const rangeKeys = allDays
    .filter(function isShown(day) {
      return day != null
    })
    .map(readDayKey)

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

    if (amount == null) {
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
    setStoredDay(day)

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

  const monthStarts = listMonthStarts(shownWeeks)
  const monthName = new Intl.DateTimeFormat(locale, { month: 'short' })
  const weekdayName = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const cellPlace = { width: cellSide, height: cellSide }
  const chosenPlace = rangeKeys.indexOf(chosenKey)

  function drawWeekday(row: number) {
    // The first of January 2023 was a Sunday.
    const namedDay = new Date(2023, 0, 1 + weekStartsOn + row)
    let name = ''

    if (row == 0 || row == 2 || row == 4) {
      name = weekdayName.format(namedDay)
    }

    return (
      <View key={row} style={[looks.weekday, { height: cellSide }]}>
        <Text numberOfLines={1} style={looks.axisName}>
          {name}
        </Text>
      </View>
    )
  }

  function drawDay(day: Date | null, row: number) {
    // The whole cell answers a press, also the gap around the square.
    if (day == null) {
      return <View key={row} style={cellPlace} />
    }

    const dayKey = readDayKey(day)

    // Looks at the touch and leaves it to the press.
    function rememberPress({ nativeEvent }: GestureResponderEvent) {
      const { pageX, pageY } = nativeEvent

      if (day != null) {
        pressed.current = { day, row, pageX, pageY }
      }

      return false
    }

    return (
      <Pressable
        accessible={false}
        key={row}
        onPress={function pickDay() {
          chooseDay(day)
        }}
        onStartShouldSetResponderCapture={rememberPress}
        style={[looks.cell, cellPlace]}
        tabIndex={-1}
        testID={`streak-day-${dayKey}`}
      >
        <Square
          amount={days[dayKey]}
          isChosen={dayKey == chosenKey}
          levels={stepLevels}
          side={side}
        />
      </Pressable>
    )
  }

  function drawWeek(week: MapWeek, column: number) {
    const monthStart = monthStarts.get(column)

    return (
      <View key={week.key} style={{ width: cellSide }}>
        <View style={looks.monthSlot}>
          {monthStart != null && (
            <Text
              numberOfLines={1}
              style={[
                looks.axisName,
                looks.monthName,
                column > shownWeeks.length - 3 && looks.lastMonthName,
              ]}
            >
              {monthName.format(monthStart)}
            </Text>
          )}
        </View>

        {week.days.map(drawDay)}
      </View>
    )
  }

  return (
    <View onLayout={rememberWidth} style={[looks.frame, style]}>
      <View
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        accessibilityLabel={`${words.activity}, ${summary}`}
        accessibilityRole="adjustable"
        accessibilityValue={{ text: line }}
        accessible={true}
        aria-valuemax={rangeKeys.length}
        aria-valuemin={1}
        aria-valuenow={Math.max(chosenPlace + 1, 1)}
        aria-valuetext={line}
        onAccessibilityAction={handleScreenReaderAction}
        onKeyDown={handleKeyDown}
        onMoveShouldSetResponderCapture={isSlidAcross}
        onResponderGrant={keepPageStill}
        onResponderMove={readDayBelowFinger}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponderCapture={forgetLastPress}
        style={[looks.map, looks.focusable, webTouches]}
        tabIndex={0}
      >
        <View
          accessibilityElementsHidden={true}
          aria-hidden={true}
          importantForAccessibility="no-hide-descendants"
          style={looks.map}
        >
          <View style={looks.weekdays}>
            <View style={looks.monthSlot} />
            {[0, 1, 2, 3, 4, 5, 6].map(drawWeekday)}
          </View>

          {shownWeeks.map(drawWeek)}
        </View>
      </View>

      <View style={looks.footer}>
        <Text style={looks.line}>{line}</Text>

        <View style={looks.legend}>
          <Text style={looks.axisName}>{words.lessActivity}</Text>
          {LEGEND_AMOUNTS.map(function drawStep(amount) {
            return (
              <Square
                amount={amount}
                key={amount}
                levels={LEGEND_LEVELS}
                side={10}
              />
            )
          })}
          <Text style={looks.axisName}>{words.moreActivity}</Text>
        </View>
      </View>
    </View>
  )
}

// A missing amount is an outline; zero is a filled, quiet square.
function Square({ side, amount, levels, isChosen = false }: SquareProps) {
  const looks = useLooks(describeLooks)
  const corner = { width: side, height: side, borderRadius: side * 0.28 }
  let ground: ViewStyle = looks.missing
  let ink = null

  if (amount != null) {
    ground = looks.nothing

    const stepNumber = pickStep(amount, levels)

    if (stepNumber > 0) {
      const strength = STEP_STRENGTHS[stepNumber - 1]

      ink = <View style={[looks.ink, { opacity: strength }]} />
    }
  }

  // The ring leaves while a finger slides on. A touch that began on it would
  // leave with it, so the cell around the square takes every touch.
  return (
    <View pointerEvents="none" style={corner}>
      <View style={[looks.ground, ground]}>{ink}</View>
      {isChosen && <View style={looks.ring} />}
    </View>
  )
}

// The page may scroll up and down, sideways the finger reads the days.
const webTouches: ViewStyle = Platform.select({
  web: { ...scrollsUpAndDown, userSelect: 'none' },
  default: {},
})

function keepPageStill() {
  return true
}

function keepTouch() {
  return false
}

function readDayFromKeys(dayKeys: readonly string[], place: number) {
  const dayKey = dayKeys.at(place)

  if (dayKey == null) {
    return null
  }

  return readDayFromKey(dayKey)
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: design.actionGap,
    },
    map: {
      flexDirection: 'row',
      borderRadius: design.radiusMedium,
    },
    focusable: {
      padding: MAP_ROOM,
    },
    weekdays: {
      width: NAMES_WIDTH,
    },
    weekday: {
      justifyContent: 'center',
    },
    cell: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    monthSlot: {
      height: 18,
    },
    monthName: {
      position: 'absolute',
      start: GAP / 2,
      // The web holds a one-line text to its narrow column without this.
      minWidth: 36,
    },
    lastMonthName: {
      start: 'auto',
      end: 0,
      textAlign: 'right',
    },
    axisName: {
      color: design.mutedForeground,
      fontSize: 10,
      lineHeight: 13,
    },
    ground: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: 3,
    },
    missing: {
      borderWidth: 1,
      borderColor: design.border,
    },
    nothing: {
      backgroundColor: design.secondary,
    },
    ink: {
      flex: 1,
      backgroundColor: design.primaryInk,
    },
    ring: {
      position: 'absolute',
      top: -2,
      bottom: -2,
      start: -2,
      end: -2,
      borderWidth: 1.5,
      borderColor: design.foreground,
      borderRadius: 5,
    },
    footer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
    },
    line: {
      flexGrow: 1,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    legend: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: GAP,
    },
  })

  return looks
}

prepareLooks(describeLooks)
