import {
  type ComponentRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  Animated,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type PanResponderGestureState,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from '../design/design-provider'
import { useDirection } from '../design/direction'
import { drawInsideRing } from '../design/inside-ring'
import type { SharedWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { scrollsUpAndDown } from '../device/web-touches'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWeekStart } from '../hooks/use-week-start'
import { useWords } from '../hooks/use-words'
import { ChevronLeftMark, ChevronRightMark } from '../icons/marks'
import {
  addDays,
  DAYS_IN_WEEK,
  hasAllowedDay,
  isDayAllowed,
  listWeekDays,
  pickCaptionDay,
  readDayKey,
  startOfWeek,
} from './week-strip-days'
import { useWeekSwipe } from './week-strip-swipe'

export interface WeekStripMark {
  date: Date
  count: number
}

const englishWords = {
  // Only heard, with a screen reader.
  previousWeek: 'Previous week',
  nextWeek: 'Next week',
  marked: function writeMarked(count: number) {
    return `${count} marked`
  },
}

interface WeekStripWords extends Pick<SharedWords, 'today'> {
  previousWeek: string
  nextWeek: string
  marked: (count: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    weekStrip: WeekStripWords
  }
}

interface WeekStripProps {
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (day: Date) => void
  marks?: readonly WeekStripMark[]
  formatMarks?: (count: number) => string
  minDate?: Date
  maxDate?: Date
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  locale?: string
  previousLabel?: string
  nextLabel?: string
  todayLabel?: string
  style?: StyleProp<ViewStyle>
}

interface Browsed {
  chosenKey: string
  weekStart: Date
}

interface DayCellProps {
  day: Date
  words: DayWords
  isToday: boolean
  isAllowed: boolean
  markCount: number
  // The inked copy lies inside the sliding pill and is only there to be seen.
  isInked: boolean
  hasOwnPill: boolean
  isChosen: boolean
  isTabStop: boolean
  onPress?: (day: Date) => void
  onKeyDown?: (event: KeyDownEvent, day: Date) => void
  onReady?: (dayKey: string, cell: DayNode | null) => void
}

type DayNode = ComponentRef<typeof View>

interface DayWords {
  weekday: string
  spoken: string
}

// Any week will do: it is drawn unseen until the real today is known.
const UNSEEN_DAY = new Date(2027, 0, 4)
const PAGE_STEPS = [-1, 0, 1]
const SWIPE_SHARE = 0.25
const SWIPE_SPEED = 0.35
const MOST_DOTS = 3

export function WeekStrip({
  value,
  defaultValue = null,
  onValueChange,
  marks = [],
  formatMarks,
  minDate,
  maxDate,
  weekStartsOn: ownWeekStart,
  locale: ownLocale,
  previousLabel,
  nextLabel,
  todayLabel,
  style,
}: WeekStripProps) {
  const words = useWords('weekStrip', englishWords, {
    previousWeek: previousLabel,
    nextWeek: nextLabel,
    today: todayLabel,
    marked: formatMarks,
  })
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const locale = useLocale(ownLocale)
  const weekStartsOn = useWeekStart(ownWeekStart)
  const isRightToLeft = useDirection() == 'rtl'
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()

  const [storedDay, setStoredDay] = useState(defaultValue)
  const [browsed, setBrowsed] = useState<Browsed | null>(null)
  const [width, setWidth] = useState(0)
  // The server has no today, so the first picture never reads the clock.
  const todayKey = useSyncExternalStore(watchNothing, readTodayKey, readNoKey)

  let today: Date | null = null

  if (todayKey != '') {
    today = new Date(`${todayKey}T00:00`)
  }

  let chosenDay = storedDay

  if (value !== undefined) {
    chosenDay = value
  }

  let chosenKey = ''

  if (chosenDay != null) {
    chosenKey = readDayKey(chosenDay)
  }

  const anchorDay = chosenDay || today || minDate || null
  let weekStart = startOfWeek(anchorDay || UNSEEN_DAY, weekStartsOn)

  // A week the person swiped to is forgotten once another day is chosen.
  if (browsed != null && browsed.chosenKey == chosenKey) {
    weekStart = startOfWeek(browsed.weekStart, weekStartsOn)
  }

  const weekKey = readDayKey(weekStart)
  const weekDays = listWeekDays(weekStart)
  const chosenIndex = weekDays.findIndex(function isChosen(day) {
    return readDayKey(day) == chosenKey
  })

  const limits = { minDate, maxDate }
  const canGoBack = hasAllowedDay(addDays(weekStart, -DAYS_IN_WEEK), limits)
  const canGoOn = hasAllowedDay(addDays(weekStart, DAYS_IN_WEEK), limits)
  const cellWidth = width / DAYS_IN_WEEK

  // Pages and the pill run towards the end side, which is leftwards in RTL.
  let endward = 1

  if (isRightToLeft) {
    endward = -1
  }

  const [pageShift] = useState(function startPages() {
    return new Animated.Value(0)
  })
  const [pillPlace] = useState(function startPill() {
    return new Animated.Value(Math.max(chosenIndex, 0))
  })
  const [cells] = useState(function startCells() {
    return new Map<string, DayNode>()
  })
  const [focusRequest, setFocusRequest] = useState({ dayKey: '' })
  const pillWeek = useRef(weekKey)
  const contentKey = writeContentKey(weekStart)
  const restedContent = useRef(contentKey)
  const swipedContent = useRef(contentKey)
  const turningSteps = useRef(0)

  // Before the next picture, or the week after the new one shows for a moment.
  useLayoutEffect(
    function restPagesOnNewContent() {
      if (restedContent.current != contentKey) {
        restedContent.current = contentKey
        turningSteps.current = 0
        pageShift.stopAnimation()
        pageShift.setValue(0)
      }
    },
    [contentKey, pageShift],
  )

  useLayoutEffect(
    function slidePill() {
      const isSameWeek = pillWeek.current == weekKey
      pillWeek.current = weekKey

      if (chosenIndex < 0) {
        return
      }

      if (isSameWeek == false || isMotionReduced) {
        pillPlace.setValue(chosenIndex)
        return
      }

      Animated.spring(pillPlace, {
        toValue: chosenIndex,
        stiffness: 320,
        damping: 30,
        mass: 0.9,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [chosenIndex, weekKey, isMotionReduced, pillPlace],
  )

  useEffect(
    function focusMovedDay() {
      const cell = cells.get(focusRequest.dayKey)

      if (cell != null) {
        cell.focus()
      }
    },
    [focusRequest, cells],
  )

  function chooseDay(day: Date) {
    setBrowsed(null)
    setStoredDay(day)

    if (readDayKey(day) != chosenKey) {
      vibrate('tick')
      onValueChange?.(day)
    }
  }

  function writeContentKey(shownWeekStart: Date) {
    return `${readDayKey(shownWeekStart)} ${chosenKey}`
  }

  function readWeekAfter(steps: number) {
    return addDays(weekStart, steps * DAYS_IN_WEEK)
  }

  function showWeek(steps: number) {
    const nextWeekStart = readWeekAfter(steps)

    if (hasAllowedDay(nextWeekStart, limits)) {
      setBrowsed({ chosenKey, weekStart: nextWeekStart })
    }
  }

  // A turn that is still under way arrives at once.
  function endTurn() {
    const steps = turningSteps.current

    turningSteps.current = 0
    pageShift.stopAnimation()
    pageShift.setValue(0)

    return steps
  }

  function turnAgain(steps: number) {
    const firstSteps = endTurn()
    const allSteps = firstSteps + steps

    if (hasAllowedDay(readWeekAfter(allSteps), limits)) {
      showWeek(allSteps)
      return
    }

    showWeek(firstSteps)
  }

  function turnToWeek(steps: number) {
    if (turningSteps.current != 0) {
      turnAgain(steps)
      return
    }

    if (isMotionReduced || width == 0) {
      pageShift.setValue(0)
      showWeek(steps)
      return
    }

    turningSteps.current = steps

    Animated.timing(pageShift, {
      toValue: -steps * endward * width,
      duration: 220 * timeScale,
      useNativeDriver: canUseNativeDriver(),
    }).start(function showTurnedWeek({ finished: isFinished }) {
      if (isFinished) {
        showWeek(steps)
      }
    })
  }

  function settle() {
    Animated.spring(pageShift, {
      toValue: 0,
      stiffness: 300,
      damping: 32,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  function canPull(distance: number) {
    const isTowardsNext = distance * endward < 0

    if (isTowardsNext) {
      return canGoOn
    }

    return canGoBack
  }

  function startSwipe() {
    const steps = endTurn()

    swipedContent.current = writeContentKey(readWeekAfter(steps))

    if (steps != 0) {
      showWeek(steps)
    }
  }

  // The app may show another day or week while a finger pulls. That week was
  // not the one the person pulled, so the rest of the swipe counts for nothing.
  function isSwipeOver() {
    return swipedContent.current != contentKey
  }

  function followFinger(distance: number) {
    if (isSwipeOver()) {
      return
    }

    if (canPull(distance)) {
      pageShift.setValue(distance)
      return
    }

    pageShift.setValue(distance * 0.2)
  }

  function finishSwipe({ dx, vx }: PanResponderGestureState) {
    if (isSwipeOver()) {
      return
    }

    const isFarEnough = Math.abs(dx) > width * SWIPE_SHARE
    const isFlung = Math.abs(vx) > SWIPE_SPEED && vx * dx > 0

    if (canPull(dx) && (isFarEnough || isFlung)) {
      turnToWeek(-Math.sign(dx) * endward)
      return
    }

    settle()
  }

  const swipeHandlers = useWeekSwipe({
    onStart: startSwipe,
    onPull: followFinger,
    onLetGo: finishSwipe,
    onCancel: settle,
  })

  function moveChoice(event: KeyDownEvent, day: Date) {
    const stepsByKey = new Map([
      ['ArrowLeft', -endward],
      ['ArrowRight', endward],
      ['PageUp', -DAYS_IN_WEEK],
      ['PageDown', DAYS_IN_WEEK],
    ])
    const steps = stepsByKey.get(event.nativeEvent.key)

    if (steps == null) {
      return
    }

    event.preventDefault()

    const nextDay = addDays(day, steps)

    if (isDayAllowed(nextDay, limits)) {
      setFocusRequest({ dayKey: readDayKey(nextDay) })
      chooseDay(nextDay)
    }
  }

  function rememberCell(dayKey: string, cell: DayNode | null) {
    if (cell == null) {
      cells.delete(dayKey)
      return
    }

    cells.set(dayKey, cell)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const firstOpenDay = weekDays.find(function isOpen(day) {
    return isDayAllowed(day, limits)
  })
  let tabKey = chosenKey

  if (chosenIndex < 0 && firstOpenDay != null) {
    tabKey = readDayKey(firstOpenDay)
  }

  const weekdayNames = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const spokenNames = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  function drawDay(day: Date, isInked: boolean, isOnScreen: boolean) {
    const dayKey = readDayKey(day)
    const isToday = today != null && readDayKey(today) == dayKey
    const mark = marks.find(function isOfDay(candidate) {
      return readDayKey(candidate.date) == dayKey
    })
    let markCount = 0

    if (mark != null) {
      markCount = mark.count
    }

    const spokenParts = [spokenNames.format(day)]

    if (isToday) {
      spokenParts.push(words.today)
    }

    if (markCount > 0) {
      spokenParts.push(words.marked(markCount))
    }

    const dayWords = {
      weekday: weekdayNames.format(day),
      spoken: spokenParts.join(', '),
    }
    // The pill that slides belongs to the week on screen, once it is measured.
    const hasSlidingPill = isOnScreen && width > 0
    let presses = {}

    if (isOnScreen && isInked == false) {
      presses = {
        onPress: chooseDay,
        onKeyDown: moveChoice,
        onReady: rememberCell,
      }
    }

    return (
      <DayCell
        day={day}
        hasOwnPill={dayKey == chosenKey && hasSlidingPill == false}
        isAllowed={isDayAllowed(day, limits)}
        isChosen={dayKey == chosenKey}
        isInked={isInked}
        isTabStop={dayKey == tabKey}
        isToday={isToday}
        key={dayKey}
        markCount={markCount}
        words={dayWords}
        {...presses}
      />
    )
  }

  function drawPage(steps: number) {
    const pageStart = readWeekAfter(steps)
    const days = listWeekDays(pageStart)
    const isOnScreen = steps == 0

    // A week keeps its page when it moves aside, and with it the finger on it.
    return (
      <View
        accessibilityElementsHidden={isOnScreen == false}
        aria-hidden={isOnScreen == false}
        importantForAccessibility={pickReach(isOnScreen)}
        key={readDayKey(pageStart)}
        style={[looks.page, pickPageSize(width)]}
      >
        {days.map(function drawPageDay(day) {
          return drawDay(day, false, isOnScreen)
        })}
      </View>
    )
  }

  function drawPill() {
    if (chosenIndex < 0 || width == 0) {
      return null
    }

    const pillShift = pillPlace.interpolate({
      inputRange: [0, 1],
      outputRange: [0, cellWidth * endward],
    })
    const counterShift = Animated.multiply(pillShift, -1)

    return (
      <Animated.View
        accessibilityElementsHidden={true}
        aria-hidden={true}
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={[
          looks.pill,
          { width: cellWidth, transform: [{ translateX: pillShift }] },
        ]}
      >
        <Animated.View
          style={[
            looks.page,
            { width, transform: [{ translateX: counterShift }] },
          ]}
        >
          {weekDays.map(function drawInkedDay(day) {
            return drawDay(day, true, true)
          })}
        </Animated.View>
      </Animated.View>
    )
  }

  const captionDay = pickCaptionDay(weekStart, chosenDay)
  const monthName = new Intl.DateTimeFormat(locale, { month: 'long' })
  const isDated = anchorDay != null
  let pages = PAGE_STEPS

  if (width == 0) {
    pages = [0]
  }

  let pagePlace = 0

  if (width > 0) {
    pagePlace = -width
  }

  return (
    <View style={[looks.frame, !isDated && looks.unseen, style]}>
      <View style={looks.header}>
        <Text
          accessibilityLiveRegion="polite"
          accessibilityRole="header"
          style={looks.month}
        >
          {monthName.format(captionDay)}
          <Text style={looks.year}>{` ${captionDay.getFullYear()}`}</Text>
        </Text>

        <Pressable
          accessibilityLabel={words.previousWeek}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canGoBack }}
          disabled={!canGoBack}
          onPress={function goBack() {
            turnToWeek(-1)
          }}
          style={[looks.arrow, !canGoBack && looks.faded]}
        >
          {drawArrow(isRightToLeft, design.foreground)}
        </Pressable>

        <Pressable
          accessibilityLabel={words.nextWeek}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canGoOn }}
          disabled={!canGoOn}
          onPress={function goOn() {
            turnToWeek(1)
          }}
          style={[looks.arrow, !canGoOn && looks.faded]}
        >
          {drawArrow(!isRightToLeft, design.foreground)}
        </Pressable>
      </View>

      <View
        {...swipeHandlers}
        onLayout={rememberWidth}
        style={[looks.window, webTouches]}
      >
        <Animated.View
          style={[
            looks.pages,
            { marginStart: pagePlace, transform: [{ translateX: pageShift }] },
          ]}
        >
          {pages.map(drawPage)}

          <View
            pointerEvents="box-none"
            style={[looks.pillTrack, { start: width }]}
          >
            {drawPill()}
          </View>
        </Animated.View>
      </View>
    </View>
  )
}

function DayCell({
  day,
  words,
  isToday,
  isAllowed,
  markCount,
  isInked,
  hasOwnPill,
  isChosen,
  isTabStop,
  onPress,
  onKeyDown,
  onReady,
}: DayCellProps) {
  const looks = useLooks(describeLooks)
  const dotCount = Math.min(markCount, MOST_DOTS)
  const dots = ['first', 'second', 'third'].slice(0, dotCount)
  let tabIndex: 0 | -1 = -1

  if (isTabStop && onPress != null) {
    tabIndex = 0
  }

  const isOnPill = isInked || hasOwnPill

  return (
    <Pressable
      accessibilityLabel={words.spoken}
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen, disabled: !isAllowed }}
      aria-pressed={isChosen}
      disabled={!isAllowed}
      onKeyDown={function handleKeyDown(event: KeyDownEvent) {
        if (onKeyDown != null) {
          onKeyDown(event, day)
        }
      }}
      onPress={function handlePress() {
        if (onPress != null) {
          onPress(day)
        }
      }}
      ref={function rememberDay(cell: DayNode | null) {
        if (onReady != null) {
          onReady(readDayKey(day), cell)
        }
      }}
      style={[
        looks.day,
        isToday && looks.today,
        isInked && looks.inkedDay,
        hasOwnPill && looks.chosenDay,
        !isAllowed && looks.faded,
      ]}
      tabIndex={tabIndex}
    >
      <Text numberOfLines={1} style={[looks.weekday, isOnPill && looks.ink]}>
        {words.weekday}
      </Text>
      <Text style={[looks.date, isOnPill && looks.ink]}>{day.getDate()}</Text>
      <View style={looks.dots}>
        {dots.map(function drawDot(dot) {
          return (
            <View key={dot} style={[looks.dot, isOnPill && looks.inkDot]} />
          )
        })}
      </View>
    </Pressable>
  )
}

// Today does not move while the strip is on screen, so there is nothing to watch.
function watchNothing() {
  return function stopWatching() {}
}

function readTodayKey() {
  return readDayKey(new Date())
}

function readNoKey() {
  return ''
}

const WHOLE_WIDTH: ViewStyle = { width: '100%' }

function pickPageSize(width: number) {
  if (width == 0) {
    return WHOLE_WIDTH
  }

  return { width }
}

function pickReach(isOnScreen: boolean) {
  if (isOnScreen) {
    return 'auto'
  }

  return 'no-hide-descendants'
}

function drawArrow(pointsRight: boolean, ink: string) {
  if (pointsRight) {
    return <ChevronRightMark color={ink} />
  }

  return <ChevronLeftMark color={ink} />
}

// Lets a finger scroll the page up and down while the strip takes sideways.
const webTouches: ViewStyle = Platform.select({
  web: { ...scrollsUpAndDown, userSelect: 'none' },
  default: {},
})

const DAY_HEIGHT = 76
const WINDOW_ROOM = 5

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: design.dialogGap,
    },
    unseen: {
      opacity: 0,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      paddingStart: design.captionGap,
    },
    month: {
      flex: 1,
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    year: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    arrow: {
      width: design.controlHeight,
      height: design.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    faded: {
      opacity: 0.3,
    },
    // The room above and below keeps a day's focus ring from being cut off.
    window: {
      overflow: 'hidden',
      marginVertical: -WINDOW_ROOM,
      paddingVertical: WINDOW_ROOM,
    },
    pages: {
      flexDirection: 'row',
    },
    page: {
      flexDirection: 'row',
    },
    day: {
      flex: 1,
      height: DAY_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
      borderRadius: design.radiusExtraLarge,
      borderWidth: 1.5,
      borderColor: design.transparent,
      ...drawInsideRing(design.radiusExtraLarge),
    },
    today: {
      borderColor: design.border,
    },
    inkedDay: {
      borderColor: design.transparent,
      outlineColor: design.primaryForeground,
    },
    chosenDay: {
      borderColor: design.primary,
      backgroundColor: design.primary,
      outlineColor: design.primaryForeground,
    },
    pillTrack: {
      position: 'absolute',
      top: 0,
      height: DAY_HEIGHT,
    },
    pill: {
      height: DAY_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.primary,
    },
    weekday: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
    },
    date: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    ink: {
      color: design.primaryForeground,
    },
    dots: {
      height: 5,
      flexDirection: 'row',
      gap: 3,
    },
    dot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: design.primaryInk,
    },
    inkDot: {
      backgroundColor: design.primaryForeground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
