import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { type Direction, useDirection } from './direction'
import {
  MovingNumber,
  type NumberEffect,
  useNumberEffect,
} from './moving-number'
import {
  dragSun,
  keepInDay,
  LAST_MINUTE,
  measureSunHeight,
  type PlacedLabel,
  placeAcross,
  placeLabels,
  readKeyedMinute,
  readTappedMinute,
  type SunPathMark,
  writeTime,
} from './sun-path-day'
import { pickSkyLight } from './sun-path-light'
import { SunPathSky } from './sun-path-sky'
import { Text } from './text'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'

export type { SunPathMark }

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    sunPath: SunPathWords
  }
}

interface SunPathWords {
  sunrise: string
  sunset: string
  timeOfDay: string
}

const englishWords = {
  sunrise: 'Sunrise',
  sunset: 'Sunset',
  // Only heard, with a screen reader.
  timeOfDay: 'Time of day',
}

export type SunPathSize = 'sm' | 'md' | 'lg'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface SunPathProps {
  sunrise: number
  sunset: number
  value?: number
  defaultValue?: number
  onValueChange?: (minute: number) => void
  marks?: readonly SunPathMark[]
  draggable?: boolean
  step?: number
  size?: SunPathSize
  label?: string
  sunriseLabel?: string
  sunsetLabel?: string
  formatTime?: (minute: number) => string
  numberEffect?: NumberEffect
  style?: StyleProp<ViewStyle>
}

interface SunTouch {
  startX: number
  startMinute: number
  hasMoved: boolean
}

interface MarkLabelsProps {
  marks: readonly SunPathMark[]
  minute: number
  width: number
  direction: Direction
  formatTime: (minute: number) => string
}

interface MarkLabelProps {
  label: string
  time: string
  isNext: boolean
}

interface LabelLinesProps {
  spots: readonly number[]
  labels: readonly PlacedLabel[]
  width: number
  direction: Direction
}

export function SunPath({
  sunrise,
  sunset,
  value,
  defaultValue = 720,
  onValueChange,
  marks = NO_MARKS,
  draggable: isDraggable = true,
  step = 5,
  size = 'md',
  label,
  sunriseLabel,
  sunsetLabel,
  formatTime = writeTime,
  numberEffect: ownNumberEffect,
  style,
}: SunPathProps) {
  const looks = useLooks(describeLooks)
  const numberEffect = useNumberEffect(ownNumberEffect)
  const words = useWords('sunPath', englishWords, {
    timeOfDay: label,
    sunrise: sunriseLabel,
    sunset: sunsetLabel,
  })
  const direction = useDirection()
  const [heldMinute, setHeldMinute] = useState(defaultValue)
  const [width, setWidth] = useState(FIRST_WIDTH)
  const [isDragging, setIsDragging] = useState(false)
  const touch = useRef<SunTouch | null>(null)

  const minute = keepInDay(value ?? heldMinute)
  const shownMinute = useGlidingMinute(minute, isDragging)
  const spokenTime = formatTime(minute)

  // The plain time runs along with the sun. A moving one goes there by itself.
  function pickWrittenMinute() {
    if (numberEffect == 'none') {
      return keepInDay(shownMinute)
    }

    return minute
  }

  const { height, sunRadius } = SIZES[size]
  const plan = { width, height, sunrise, sunset }

  const allMarks = [
    { minute: sunrise, label: words.sunrise },
    ...marks,
    { minute: sunset, label: words.sunset },
  ].sort(function byMinute(mark, otherMark) {
    return mark.minute - otherMark.minute
  })

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function changeMinute(nextMinute: number) {
    const keptMinute = keepInDay(nextMinute)

    if (keptMinute == minute) {
      return
    }

    setHeldMinute(keptMinute)
    onValueChange?.(keptMinute)
  }

  function moveToStep(nextMinute: number) {
    changeMinute(Math.round(nextMinute / step) * step)
  }

  function canDrag() {
    return isDraggable
  }

  function startTouch(event: GestureResponderEvent) {
    touch.current = {
      startX: event.nativeEvent.pageX,
      startMinute: minute,
      hasMoved: false,
    }
  }

  function followFinger(event: GestureResponderEvent) {
    if (touch.current == null) {
      return
    }

    const movedX = event.nativeEvent.pageX - touch.current.startX

    if (Math.abs(movedX) >= SHORTEST_DRAG) {
      touch.current.hasMoved = true
      setIsDragging(true)
    }

    if (touch.current.hasMoved == false) {
      return
    }

    moveToStep(
      dragSun({
        startMinute: touch.current.startMinute,
        movedX,
        width,
        direction,
      }),
    )
  }

  // A press without a drag brings the sun to the finger.
  function finishTouch(event: GestureResponderEvent) {
    const isPress = touch.current?.hasMoved == false

    endTouch()

    if (isPress) {
      const pressedX = event.nativeEvent.locationX

      moveToStep(readTappedMinute(pressedX, width, direction))
    }
  }

  function endTouch() {
    touch.current = null
    setIsDragging(false)
  }

  // Until the sun moves, the page may still take the finger to scroll.
  function letPageScroll() {
    return touch.current?.hasMoved != true
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextMinute = readKeyedMinute({
      key: event.nativeEvent.key,
      minute,
      step,
      direction,
    })

    if (nextMinute == null) {
      return
    }

    // The arrow keys would also scroll the page.
    event.preventDefault()
    changeMinute(nextMinute)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changeMinute(minute + SPOKEN_STEP)
        return

      case 'decrement':
        changeMinute(minute - SPOKEN_STEP)
    }
  }

  const sliderSettings = {
    accessibilityActions: ADJUST_ACTIONS,
    accessibilityLabel: words.timeOfDay,
    accessibilityRole: 'adjustable',
    accessibilityValue: {
      min: 0,
      max: LAST_MINUTE,
      now: minute,
      text: spokenTime,
    },
    onAccessibilityAction: handleAccessibilityAction,
    onKeyDown: handleKeyDown,
    onResponderGrant: startTouch,
    onResponderMove: followFinger,
    onResponderRelease: finishTouch,
    onResponderTerminate: endTouch,
    onResponderTerminationRequest: letPageScroll,
    onStartShouldSetResponder: canDrag,
    tabIndex: 0,
  } as const

  const pictureSettings = {
    accessibilityLabel: `${words.timeOfDay}, ${spokenTime}`,
    accessibilityRole: 'image',
  } as const

  return (
    <View style={[looks.root, style]}>
      <View
        accessible
        onLayout={rememberWidth}
        style={[looks.sky, { height }, isDraggable && looks.skyWithDrag]}
        {...(isDraggable && sliderSettings)}
        {...(isDraggable == false && pictureSettings)}
      >
        <View style={[looks.still, direction == 'rtl' && looks.mirrored]}>
          <SunPathSky
            marks={allMarks}
            minute={shownMinute}
            plan={plan}
            sunRadius={sunRadius}
          />
        </View>

        <View
          style={[
            looks.time,
            { start: placeTimeStart(placeAcross(shownMinute, width), width) },
          ]}
        >
          <MovingNumber
            effect={numberEffect}
            numberOfLines={1}
            style={[
              looks.timeWords,
              { color: pickSkyLight(measureSunHeight(shownMinute, plan)).ink },
            ]}
          >
            {formatTime(pickWrittenMinute())}
          </MovingNumber>
        </View>
      </View>

      <MarkLabels
        direction={direction}
        formatTime={formatTime}
        marks={allMarks}
        minute={minute}
        width={width}
      />
    </View>
  )
}

function MarkLabels({
  marks,
  minute,
  width,
  direction,
  formatTime,
}: MarkLabelsProps) {
  const looks = useLooks(describeLooks)
  const { fontScale } = useWindowDimensions()

  const nextMark = marks.find(function isAhead(mark) {
    return mark.minute > minute
  })

  const spots = marks.map(function findSpot(mark) {
    return placeAcross(mark.minute, width)
  })

  const labelSpots = marks.map(function measureLabel(mark) {
    const time = formatTime(mark.minute)
    const letterCount = Math.max(mark.label.length, time.length)

    return {
      across: placeAcross(mark.minute, width),
      width: letterCount * LETTER_WIDTH * fontScale + LABEL_ROOM,
    }
  })

  const labels = placeLabels(labelSpots, width)

  return (
    <View>
      <LabelLines
        direction={direction}
        labels={labels}
        spots={spots}
        width={width}
      />

      <View style={looks.labels}>
        {marks.map(function showLabel(mark, position) {
          return (
            <View
              key={`${mark.minute} ${mark.label}`}
              style={describeLabelPlace(labels, position)}
            >
              <MarkLabel
                isNext={mark == nextMark}
                label={mark.label}
                time={formatTime(mark.minute)}
              />
            </View>
          )
        })}
      </View>
    </View>
  )
}

function MarkLabel({ label, time, isNext }: MarkLabelProps) {
  const looks = useLooks(describeLooks)

  return (
    <View accessible style={looks.label}>
      <Text
        numberOfLines={1}
        style={[looks.labelWords, isNext && looks.nextLabelWords]}
      >
        {label}
      </Text>
      <Text
        numberOfLines={1}
        style={[looks.labelTime, isNext && looks.nextLabelWords]}
      >
        {time}
      </Text>
    </View>
  )
}

function LabelLines({ spots, labels, width, direction }: LabelLinesProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  return (
    <View
      aria-hidden
      style={[looks.lines, direction == 'rtl' && looks.mirrored]}
    >
      <Svg
        height={LINES_HEIGHT}
        viewBox={`0 0 ${width} ${LINES_HEIGHT}`}
        width={width}
      >
        {labels.map(function showLine(placedLabel, position) {
          const labelMiddle = placedLabel.start + placedLabel.width / 2
          const spot = spots[position] ?? labelMiddle

          return (
            <Path
              d={`M ${spot} 0 C ${spot} 9 ${labelMiddle} 5 ${labelMiddle} ${LINES_HEIGHT}`}
              fill="none"
              key={labelMiddle}
              stroke={design.switchTrack}
              strokeWidth={1}
            />
          )
        })}
      </Svg>
    </View>
  )
}

// The sun glides to a far hour, but stays under a finger without any delay.
function useGlidingMinute(minute: number, isDragging: boolean): number {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [glidedMinute, setGlidedMinute] = useState(minute)
  const [glide] = useState(function createGlide() {
    return new Animated.Value(minute)
  })

  const isAtOnce = isDragging || isMotionReduced

  useEffect(
    function followGlide() {
      const listener = glide.addListener(function showGlide(moment) {
        setGlidedMinute(moment.value)
      })

      return function stopFollowing() {
        glide.removeListener(listener)
      }
    },
    [glide],
  )

  useEffect(
    function moveSun() {
      if (isAtOnce) {
        glide.setValue(minute)
        return
      }

      const gliding = Animated.timing(glide, {
        toValue: minute,
        duration: GLIDE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      })

      gliding.start()

      return function stopGliding() {
        gliding.stop()
      }
    },
    [glide, isAtOnce, minute, timeScale],
  )

  if (isAtOnce) {
    return minute
  }

  return glidedMinute
}

const NO_MARKS: readonly SunPathMark[] = []
const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

const SIZES = {
  sm: { height: 132, sunRadius: 8 },
  md: { height: 188, sunRadius: 11 },
  lg: { height: 248, sunRadius: 13 },
}

// A page made on a server has no width yet. The real one follows at once.
const FIRST_WIDTH = 320
const SHORTEST_DRAG = 4
const SPOKEN_STEP = 30
const GLIDE_MILLISECONDS = 480
const TIME_WIDTH = 72
const TIME_MARGIN = 4
const LINES_HEIGHT = 14
const LETTER_WIDTH = 7.2
const LABEL_ROOM = 6

function placeTimeStart(sunAcross: number, width: number): number {
  const lastStart = width - TIME_WIDTH - TIME_MARGIN
  const middleStart = sunAcross - TIME_WIDTH / 2

  return Math.max(TIME_MARGIN, Math.min(middleStart, lastStart))
}

// Each label stands a margin after the one before it, so the row is as high as
// its words, also when a person reads with large letters.
function describeLabelPlace(labels: readonly PlacedLabel[], position: number) {
  const placedLabel = labels[position]
  const labelBefore = labels[position - 1]

  if (placedLabel == null) {
    return null
  }

  if (labelBefore == null) {
    return { width: placedLabel.width, marginStart: placedLabel.start }
  }

  const endBefore = labelBefore.start + labelBefore.width

  return {
    width: placedLabel.width,
    marginStart: placedLabel.start - endBefore,
  }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    root: {
      width: '100%',
    },
    sky: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    skyWithDrag: {
      cursor: 'pointer',
      touchAction: 'pan-y',
      userSelect: 'none',
    },
    still: {
      pointerEvents: 'none',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    time: {
      position: 'absolute',
      top: 12,
      width: TIME_WIDTH,
      alignItems: 'center',
      pointerEvents: 'none',
    },
    timeWords: {
      fontSize: 13,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    lines: {
      height: LINES_HEIGHT,
    },
    labels: {
      flexDirection: 'row',
      paddingTop: 2,
    },
    label: {
      alignItems: 'center',
      gap: 1,
    },
    labelWords: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
      lineHeight: 16,
    },
    labelTime: {
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    nextLabelWords: {
      color: design.primaryInk,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
