import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import type { SomeWords } from '../../design/language'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../../design/touchmade'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { KEEP_FINGER } from '../../device/keep-finger'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import {
  MovingNumber,
  type NumberEffect,
} from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { MINUTES_IN_DAY } from '../time-units'
import {
  BAND_WIDTH,
  DayRingDrawing,
  readBandRadius,
  readRingPlace,
} from './drawing'
import {
  type DayRange,
  type DayRingGrip,
  fitRange,
  moveRange,
  readAngleOfTime,
  readLength,
  readTimeAtPoint,
  readTimeChange,
  spreadEnds,
  wrapTime,
  writeLength,
  writeTime,
} from './time'
import { type DayRingWords, englishDayRingWords } from './words'

export type { DayRange } from './time'

export type DayRingSize = 'sm' | 'md' | 'lg'

interface DayRingProps {
  value?: DayRange
  defaultValue?: DayRange
  onValueChange?: (value: DayRange) => void
  step?: number
  shortest?: number
  longest?: number
  startSign?: ReactNode
  endSign?: ReactNode
  words?: SomeWords<DayRingWords>
  formatTime?: (minute: number) => string
  formatLength?: (minutes: number) => string
  numberEffect?: NumberEffect
  size?: DayRingSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface RingDrag {
  grip: DayRingGrip
  grabbed: DayRange
  sent: DayRange[]
  centerX: number
  centerY: number
  fingerTime: number
  minutes: number
}

interface RingPress {
  across: number
  down: number
}

interface HandleProps {
  side: number
  minute: number
  shownAt: number
  label: string
  words: string
  sign: ReactNode
  isHeld: boolean
  disabled: boolean
  onMove: (minutes: number) => void
  step: number
}

// The little of a browser element that a phone's type list leaves out.
interface StoppableEvent {
  preventDefault: () => void
}

interface PageElement {
  addEventListener: (
    name: string,
    listener: (event: StoppableEvent) => void,
    options: { passive: boolean },
  ) => void
  removeEventListener: (
    name: string,
    listener: (event: StoppableEvent) => void,
  ) => void
}

function isPageElement(node: unknown): node is PageElement {
  return typeof node == 'object' && node != null && 'addEventListener' in node
}

const SIDES = { sm: 240, md: 280, lg: 328 }
const HANDLE_SIDE = 34
const HANDLE_APART = 36
const GRAB_REACH = 26
const LENGTH_SHARE = 0.105

export function DayRing({
  value,
  defaultValue = { start: 1380, end: 420 },
  onValueChange,
  step = 5,
  shortest = 30,
  longest = MINUTES_IN_DAY - 30,
  startSign,
  endSign,
  words: passedWords,
  formatTime = writeTime,
  formatLength,
  numberEffect,
  size = 'md',
  disabled = false,
  style,
}: DayRingProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const design = useDesign()
  const [appRange, changeRange] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [heldGrip, setHeldGrip] = useState<DayRingGrip | null>(null)
  const drag = useRef<RingDrag | null>(null)

  const limits = { step, shortest, longest }
  const side = SIDES[size]
  const ringRef = useRef<ComponentRef<typeof View>>(null)
  const range = fitRange(appRange, limits)
  const words = useWords('dayRing', englishDayRingWords, passedWords)
  const length = readLength(range)
  let lengthWords = writeLength(length, words)

  if (formatLength != null) {
    lengthWords = formatLength(length)
  }

  const startWords = formatTime(range.start)
  const endWords = formatTime(range.end)
  const apartMinutes =
    (HANDLE_APART / (readBandRadius(side) * Math.PI * 2)) * MINUTES_IN_DAY
  const shownEnds = spreadEnds(range, apartMinutes)

  const changeToFittedRange = useEffectEvent(changeRange)

  // New limits in the middle of a drag move the ends, so the app hears of it.
  useEffect(
    function sendTimesTheLimitsMoved() {
      const held = drag.current

      if (held == null || isSameRange(appRange, range)) {
        return
      }

      // Times the app chose itself are not ours to change.
      if (isOneOf(appRange, held.sent) == false) {
        return
      }

      held.sent.push(range)
      changeToFittedRange(range)
    },
    [appRange, range],
  )

  // A browser would scroll the page under a dragged end. Only a finger that
  // holds the band or an end stops that, so the rest of the square scrolls.
  useEffect(function keepPageStillWhileDragging() {
    const ring: unknown = ringRef.current

    if (Platform.OS != 'web' || isPageElement(ring) == false) {
      return
    }

    const element = ring

    function stopScrolling(event: StoppableEvent) {
      if (drag.current != null) {
        event.preventDefault()
      }
    }

    element.addEventListener('touchmove', stopScrolling, { passive: false })

    return function letPageScroll() {
      element.removeEventListener('touchmove', stopScrolling)
    }
  }, [])

  function changeValue(nextRange: DayRange) {
    if (disabled || isSameRange(nextRange, range)) {
      return
    }

    vibrate('tick')
    changeRange(nextRange)
  }

  function moveBy(grip: DayRingGrip, minutes: number) {
    const nextRange = moveRange(range, { grip, minutes, limits })

    changeValue(nextRange)
  }

  function moveStart(minutes: number) {
    moveBy('start', minutes)
  }

  function moveEnd(minutes: number) {
    moveBy('end', minutes)
  }

  // Which part of the ring a press lands on, if it lands on one at all.
  function readGrip({ across, down }: RingPress): DayRingGrip | null {
    const radius = readBandRadius(side)

    function readDistance(minute: number) {
      const angle = readAngleOfTime(minute)
      const place = readRingPlace({ angle, radius, middle: 0 })

      return Math.hypot(across - place.across, down - place.down)
    }

    const toStart = readDistance(shownEnds.start)
    const toEnd = readDistance(shownEnds.end)

    if (Math.min(toStart, toEnd) <= GRAB_REACH) {
      if (toStart < toEnd) {
        return 'start'
      }

      return 'end'
    }

    const offBand = Math.abs(Math.hypot(across, down) - radius)
    const pressed = readTimeAtPoint(across, down)

    if (
      offBand <= BAND_WIDTH / 2 + 4 &&
      wrapTime(pressed - range.start) <= readLength(range)
    ) {
      return 'both'
    }

    return null
  }

  function canTakeTouch(event: GestureResponderEvent) {
    const { locationX, locationY } = event.nativeEvent
    const grip = readGrip({
      across: locationX - side / 2,
      down: locationY - side / 2,
    })

    return disabled == false && grip != null
  }

  function startDrag(event: GestureResponderEvent) {
    const { locationX, locationY, pageX, pageY } = event.nativeEvent
    const across = locationX - side / 2
    const down = locationY - side / 2
    const grip = readGrip({ across, down })

    if (grip == null) {
      return false
    }

    drag.current = {
      grip,
      grabbed: range,
      sent: [appRange, range],
      centerX: pageX - across,
      centerY: pageY - down,
      fingerTime: readTimeAtPoint(across, down),
      minutes: 0,
    }

    setHeldGrip(grip)

    return KEEP_FINGER
  }

  function followDrag(event: GestureResponderEvent) {
    const held = drag.current

    if (held == null) {
      return
    }

    // The app put other times on the ring, so this drag is over.
    if (isOneOf(appRange, held.sent) == false) {
      letGo()
      return
    }

    const across = event.nativeEvent.pageX - held.centerX
    const down = event.nativeEvent.pageY - held.centerY
    const fingerTime = readTimeAtPoint(across, down)

    held.minutes += readTimeChange(held.fingerTime, fingerTime)
    held.fingerTime = fingerTime

    let nextRange = moveRange(held.grabbed, {
      grip: held.grip,
      minutes: held.minutes,
      limits,
    })

    nextRange = fitRange(nextRange, limits)
    held.sent.push(nextRange)
    changeValue(nextRange)
  }

  function letGo() {
    drag.current = null
    setHeldGrip(null)
  }

  const square = { width: side, height: side }
  // The smallest ring has little room between its hour numbers.
  const lengthSize = { fontSize: Math.round(side * LENGTH_SHARE) }

  return (
    <View style={[styles.outside, style]}>
      <View
        ref={ringRef}
        onResponderGrant={startDrag}
        onResponderMove={followDrag}
        onResponderRelease={letGo}
        onResponderTerminate={letGo}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={canTakeTouch}
        style={[styles.ring, square, disabled && styles.disabled]}
      >
        <View style={styles.layer}>
          <DayRingDrawing range={range} side={side} />
        </View>

        <View style={styles.layer}>
          <MovingNumber
            allowFontScaling={false}
            effect={numberEffect}
            style={[styles.length, lengthSize]}
          >
            {lengthWords}
          </MovingNumber>
          <Text allowFontScaling={false} style={styles.times}>
            {`${startWords} – ${endWords}`}
          </Text>
        </View>

        <Handle
          disabled={disabled}
          isHeld={heldGrip == 'start' || heldGrip == 'both'}
          label={words.from}
          minute={range.start}
          shownAt={shownEnds.start}
          onMove={moveStart}
          side={side}
          sign={startSign ?? <MoonSign ink={design.foreground} />}
          step={step}
          words={`${startWords}, ${lengthWords}`}
        />
        <Handle
          disabled={disabled}
          isHeld={heldGrip == 'end' || heldGrip == 'both'}
          label={words.to}
          minute={range.end}
          shownAt={shownEnds.end}
          onMove={moveEnd}
          side={side}
          sign={endSign ?? <SunSign ink={design.foreground} />}
          step={step}
          words={`${endWords}, ${lengthWords}`}
        />
      </View>
    </View>
  )
}

function Handle({
  side,
  minute,
  shownAt,
  label,
  words,
  sign,
  isHeld,
  disabled,
  onMove,
  step,
}: HandleProps) {
  const styles = useStyles(createStyles)
  const angle = readAngleOfTime(shownAt)
  const radius = readBandRadius(side)
  const place = readRingPlace({ angle, radius, middle: 0 })
  const shift = {
    transform: [{ translateX: place.across }, { translateY: place.down }],
  }

  // A phone takes only whole numbers here, so it gets the words alone.
  function describeForScreenReader() {
    if (Platform.OS == 'web') {
      return {
        'aria-valuemin': 0,
        'aria-valuemax': MINUTES_IN_DAY - 1,
        'aria-valuenow': minute,
        'aria-valuetext': words,
      }
    }

    return { 'aria-valuetext': words }
  }

  function handleKeyDown(event: KeyDownEvent) {
    const minutes = readKeyMinutes(event.nativeEvent.key, step)

    if (minutes == 0) {
      return
    }

    // These keys would also scroll the page.
    event.preventDefault()
    onMove(minutes)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        onMove(step)
        return

      case 'decrement':
        onMove(-step)
    }
  }

  return (
    <View style={styles.layer}>
      <View
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityLabel={label}
        accessibilityRole="adjustable"
        aria-disabled={disabled}
        {...describeForScreenReader()}
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        style={[styles.handle, shift, isHeld && styles.heldHandle]}
        tabIndex={pickTabIndex(disabled)}
      >
        {sign}
      </View>
    </View>
  )
}

function MoonSign({ ink }: { ink: string }) {
  return (
    <Svg height={18} viewBox="0 0 24 24" width={18}>
      <Path
        d="M20 14.5A8.5 8.5 0 0 1 9.500 4a8.5 8.5 0 1 0 10.500 10.500z"
        fill={ink}
      />
    </Svg>
  )
}

function SunSign({ ink }: { ink: string }) {
  return (
    <Svg height={18} viewBox="0 0 24 24" width={18}>
      <Circle cx={12} cy={12} fill={ink} r={4.5} />
      <Path
        d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"
        stroke={ink}
        strokeLinecap="round"
        strokeWidth={2}
      />
    </Svg>
  )
}

const PAGE_MINUTES = 60

function readKeyMinutes(key: string, step: number): number {
  switch (key) {
    case 'ArrowUp':
    case 'ArrowRight':
      return step

    case 'ArrowDown':
    case 'ArrowLeft':
      return -step

    case 'PageUp':
      return Math.max(PAGE_MINUTES, step)

    case 'PageDown':
      return -Math.max(PAGE_MINUTES, step)

    default:
      return 0
  }
}

function isSameRange(first: DayRange, second: DayRange): boolean {
  return first.start == second.start && first.end == second.end
}

function isOneOf(range: DayRange, ranges: DayRange[]): boolean {
  return ranges.some(function isThisOne(listed) {
    return isSameRange(listed, range)
  })
}

function pickTabIndex(disabled: boolean) {
  if (disabled) {
    return -1
  }

  return 0
}

function keepTouch() {
  return false
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignItems: 'center',
    },
    ring: {
      userSelect: 'none',
      cursor: 'pointer',
    },
    disabled: {
      opacity: design.disabledOpacity,
      cursor: 'auto',
    },
    // Only the ring itself takes touches, so a finger is measured from its edge.
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
    },
    length: {
      color: design.foreground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -1,
    },
    times: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
    },
    handle: {
      width: HANDLE_SIDE,
      height: HANDLE_SIDE,
      borderRadius: HANDLE_SIDE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.card,
      boxShadow: '0 2px 6px rgba(0, 0, 0, 0.28)',
    },
    heldHandle: {
      boxShadow: '0 6px 16px rgba(0, 0, 0, 0.36)',
    },
  })

  return styles
}

prepareStyles(createStyles)
