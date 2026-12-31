import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  I18nManager,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import {
  readTickDelay,
  readTimeLeft,
} from '../../dates-and-times/countdown/countdown'
import { MILLISECONDS_IN_SECOND } from '../../dates-and-times/time-units'
import { TOUCH_SIDE } from '../../design/design/design'
import { useDirection } from '../../design/direction'
import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useOwnValue } from '../../hooks/use-own-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { Entrance } from '../../motion/entrance/entrance'
import {
  MovingNumber,
  type NumberEffect,
  useNumberEffect,
} from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { UndoButtonLine } from './line'
import { englishUndoButtonWords, type UndoButtonWords } from './words'

export type UndoButtonVariant =
  'primary' | 'destructive' | 'outline' | 'secondary'

export type UndoButtonSize = 'sm' | 'md' | 'lg'

type UndoButtonPhase = 'ready' | 'counting' | 'done'

export interface UndoButtonProps {
  label: string
  onCommit: () => void
  counting?: boolean
  onCountingChange?: (isCounting: boolean) => void
  seconds?: number
  // The time stands still, and after it starts again in full.
  paused?: boolean
  words?: SomeWords<UndoButtonWords>
  variant?: UndoButtonVariant
  size?: UndoButtonSize
  numberEffect?: NumberEffect
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface UndoButtonBoxProps extends UndoButtonProps {
  children: ReactNode
  height: number
  paddingHorizontal: number
  plateStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
}

interface UndoCountdown {
  isCounting: boolean
  seconds: number
  onEnd: () => void
}

function useUndoState({
  label,
  onCommit,
  counting,
  onCountingChange,
  seconds = 5,
  paused = false,
  words: passedWords,
  variant = 'primary',
  numberEffect: passedNumberEffect,
  disabled = false,
}: UndoButtonProps) {
  const numberEffect = useNumberEffect(passedNumberEffect)
  const words = useWords('undoButton', englishUndoButtonWords, passedWords)
  const startedWords = words.secondsToUndo(seconds)
  const [isCounting, changeCounting] = useOwnValue(
    counting,
    false,
    onCountingChange,
  )
  const [isDone, setIsDone] = useState(false)
  const [spokenWords, setSpokenWords] = useState('')
  const pressedAt = useRef(0)

  const phase = pickPhase(isCounting, isDone)
  const isTimeRunning = phase == 'counting' && paused == false
  const secondsLeft = useSecondsLeft({
    isCounting: isTimeRunning,
    seconds,
    onEnd: finish,
  })
  const openness = useOpenness(phase)

  // Someone who may not start it may still take back what is already running.
  const isBlocked = disabled && phase == 'ready'

  // What has run can't be undone. While the app still holds the countdown the
  // button stays done, and only a new start after that ends it early.
  useEffect(
    function goBackAfterDone() {
      if (isDone == false || isCounting) {
        return
      }

      function endDone() {
        setIsDone(false)
        setSpokenWords('')
      }

      const doneTimer = setTimeout(endDone, DONE_MILLISECONDS)

      return function endDoneEarly() {
        clearTimeout(doneTimer)
        endDone()
      }
    },
    [isCounting, isDone],
  )

  function finish() {
    setIsDone(true)
    setSpokenWords(words.jobDone)
    changeCounting(false)
    onCommit()
  }

  function handlePress() {
    // A press meant for Undo that comes a moment too late must not start again.
    if (phase == 'done') {
      return
    }

    if (phase == 'ready') {
      pressedAt.current = Date.now()
      setSpokenWords(startedWords)
      changeCounting(true)
      return
    }

    const millisecondsSincePress = Date.now() - pressedAt.current

    // The second half of a double click is not an undo.
    if (millisecondsSincePress < DOUBLE_PRESS_MILLISECONDS) {
      return
    }

    setSpokenWords(words.undone)
    changeCounting(false)
  }

  function pickSpokenName() {
    switch (phase) {
      case 'ready':
        return label

      case 'counting':
        return words.undo

      case 'done':
        return words.jobDone
    }
  }

  // When the app took it back the words are cleared, so the next start is heard.
  function pickAnnouncement() {
    if (phase == 'ready' && spokenWords == startedWords) {
      return ''
    }

    return spokenWords
  }

  return {
    words,
    variant,
    seconds,
    secondsLeft,
    numberEffect,
    phase,
    isTimeRunning,
    isBlocked,
    openness,
    handlePress,
    pickSpokenName,
    pickAnnouncement,
  }
}

type UndoState = ReturnType<typeof useUndoState> & {
  height: number
  isPressed: boolean
}

const Undo = createContext<UndoState | null>(null)

function useUndo() {
  const undo = useContext(Undo)

  if (undo == null) {
    throw new Error('This part belongs inside an UndoButtonBox.')
  }

  return undo
}

export function UndoButtonBox({
  children,
  height,
  paddingHorizontal,
  plateStyle,
  pressedStyle,
  disabledStyle,
  style,
  ...settings
}: UndoButtonBoxProps) {
  const undo = useUndoState(settings)

  return (
    <View style={style}>
      <Pressable
        accessibilityLabel={undo.pickSpokenName()}
        accessibilityRole="button"
        aria-disabled={undo.isBlocked}
        disabled={undo.isBlocked}
        hitSlop={readTouchMargin(height)}
        onPress={undo.handlePress}
        style={function pickPlateLook({ pressed }) {
          return [
            plateStyle,
            { height, paddingHorizontal },
            pressed && pressedStyle,
            undo.isBlocked && disabledStyle,
          ]
        }}
      >
        {function showPlate({ pressed }) {
          return (
            <Undo.Provider value={{ ...undo, height, isPressed: pressed }}>
              {children}
            </Undo.Provider>
          )
        }}
      </Pressable>

      <Announcement words={undo.pickAnnouncement()} />
    </View>
  )
}

interface UndoButtonFillProps {
  style: StyleProp<ViewStyle>
  color: string
  pressedColor: string
}

export function UndoButtonFill({
  style,
  color,
  pressedColor,
}: UndoButtonFillProps) {
  const undo = useUndo()
  let fillColor = color

  if (undo.isPressed) {
    fillColor = pressedColor
  }

  // Behind the finished hole the fill would shine through at the round corners.
  const opacity = undo.openness.interpolate({
    inputRange: [0, 0.95, 1],
    outputRange: [1, 1, 0],
  })

  return (
    <Animated.View
      style={[style, { backgroundColor: fillColor }, { opacity }]}
    />
  )
}

// The hole grows from the middle of the button out to its edge. While it is only
// a slit it is see-through, or it would strike out the words.
export function UndoButtonHole({ style }: { style: StyleProp<ViewStyle> }) {
  const undo = useUndo()

  const inset = undo.openness.interpolate({
    inputRange: [0, 1],
    outputRange: [undo.height / 2, 0],
  })

  const opacity = undo.openness.interpolate({
    inputRange: [0, 0.2, 0.5, 1],
    outputRange: [0, 0, 1, 1],
  })

  const hole = {
    top: inset,
    bottom: inset,
    start: inset,
    end: inset,
    opacity,
  }

  return <Animated.View style={[style, hole]} />
}

// An outline button keeps its line. The others show it while they are open.
export function UndoButtonBorder({ style }: { style: StyleProp<ViewStyle> }) {
  const undo = useUndo()

  return (
    <Animated.View
      style={[style, undo.variant != 'outline' && { opacity: undo.openness }]}
    />
  )
}

interface UndoButtonTimeLineProps {
  style: StyleProp<ViewStyle>
  color: string
  cornerRadius: number
}

export function UndoButtonTimeLine({
  style,
  color,
  cornerRadius,
}: UndoButtonTimeLineProps) {
  const undo = useUndo()

  return (
    <Animated.View style={[style, { opacity: undo.openness }]}>
      <UndoButtonLine
        color={color}
        cornerRadius={cornerRadius}
        height={undo.height}
        isCounting={undo.isTimeRunning}
        seconds={undo.seconds}
        secondsLeft={undo.secondsLeft}
      />
    </Animated.View>
  )
}

interface UndoButtonFaceProps {
  when: UndoButtonPhase
  style: StyleProp<ViewStyle>
  children: (words: UndoButtonWords) => ReactNode
}

// All three faces keep their place, so the longest words hold the width open.
export function UndoButtonFace({ when, style, children }: UndoButtonFaceProps) {
  const undo = useUndo()
  const isShown = undo.phase == when
  const timeScale = useTimeScale()
  const presence = useAnimatedValue(Number(isShown))

  useEffect(
    function swapFace() {
      const swap = Animated.timing(presence, {
        toValue: Number(isShown),
        delay: pickFaceDelay(isShown) * timeScale,
        duration: FACE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      swap.start()

      return function stopSwap() {
        swap.stop()
      }
    },
    [isShown, presence, timeScale],
  )

  const lift = presence.interpolate({
    inputRange: [0, 1],
    outputRange: [FACE_LIFT, 0],
  })

  const face = (
    <Animated.View
      aria-hidden={true}
      style={[
        style,
        {
          height: undo.height,
          opacity: presence,
          transform: [{ translateY: lift }],
        },
      ]}
    >
      {children(undo.words)}
    </Animated.View>
  )

  if (when == 'ready') {
    return face
  }

  // The later faces lie over the first one.
  return <View style={{ marginTop: -undo.height }}>{face}</View>
}

// The arrow that turns back. It points the other way on a right-to-left page.
export function UndoButtonMark({
  color,
  side,
}: {
  color: string
  side: number
}) {
  const direction = useDirection()
  const isRightToLeft = direction == 'rtl' || I18nManager.isRTL
  let mirrored: ViewStyle | null = null

  if (isRightToLeft) {
    mirrored = MIRRORED
  }

  return (
    <View style={mirrored}>
      <Svg fill="none" height={side} viewBox="0 0 16 16" width={side}>
        <Path
          d="M5.8 2.8 3 5.6l2.8 2.8M3.4 5.6h5.8a3.7 3.7 0 0 1 0 7.4H6.4"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
      </Svg>
    </View>
  )
}

export function UndoButtonSeconds({ style }: { style: StyleProp<TextStyle> }) {
  const { numberEffect, secondsLeft } = useUndo()

  if (numberEffect == 'none') {
    return (
      <Entrance key={secondsLeft} preset="rise">
        <Text style={style}>{secondsLeft}</Text>
      </Entrance>
    )
  }

  return (
    <MovingNumber effect={numberEffect} style={style}>
      {String(secondsLeft)}
    </MovingNumber>
  )
}

const MIRRORED: ViewStyle = { transform: [{ scaleX: -1 }] }
const DONE_MILLISECONDS = 1800
const DOUBLE_PRESS_MILLISECONDS = 400
const OPEN_MILLISECONDS = 300
const FACE_MILLISECONDS = 160
const FACE_DELAY_MILLISECONDS = 110
const FACE_LIFT = 6

// Counts by the clock, so a phone or a browser tab that slept is not late. When
// the button leaves the screen the countdown stops and nothing runs.
function useSecondsLeft({ isCounting, seconds, onEnd }: UndoCountdown): number {
  const [secondsLeft, setSecondsLeft] = useState(seconds)
  const latestOnEnd = useRef(onEnd)

  useEffect(function rememberOnEnd() {
    latestOnEnd.current = onEnd
  })

  useEffect(
    function countDown() {
      if (isCounting == false) {
        return
      }

      const endsAt = Date.now() + seconds * MILLISECONDS_IN_SECOND
      let nextTick: ReturnType<typeof setTimeout>

      function tick() {
        const timeLeft = readTimeLeft(endsAt, Date.now())

        if (timeLeft == 0) {
          latestOnEnd.current()
          return
        }

        setSecondsLeft(Math.ceil(timeLeft / MILLISECONDS_IN_SECOND))
        nextTick = setTimeout(tick, readTickDelay(timeLeft))
      }

      nextTick = setTimeout(tick, 0)

      return function stopCounting() {
        clearTimeout(nextTick)
      }
    },
    [isCounting, seconds],
  )

  return secondsLeft
}

// 0 is a solid button, 1 is one that has opened up to nothing but its edge.
function useOpenness(phase: UndoButtonPhase) {
  const isOpen = phase == 'counting'
  const timeScale = useTimeScale()
  const openness = useAnimatedValue(Number(isOpen))

  useEffect(
    function openOrFill() {
      // The size of the hole can't move on the native driver.
      const opening = Animated.timing(openness, {
        toValue: Number(isOpen),
        duration: OPEN_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      })

      opening.start()

      return function stopOpening() {
        opening.stop()
      }
    },
    [isOpen, openness, timeScale],
  )

  return openness
}

function pickPhase(isCounting: boolean, isDone: boolean): UndoButtonPhase {
  if (isDone) {
    return 'done'
  }

  if (isCounting) {
    return 'counting'
  }

  return 'ready'
}

// New words wait until the old ones are nearly gone.
function pickFaceDelay(isShown: boolean): number {
  if (isShown) {
    return FACE_DELAY_MILLISECONDS
  }

  return 0
}

function readTouchMargin(height: number): number {
  const missingHeight = TOUCH_SIDE - height

  return Math.max(missingHeight / 2, 0)
}
