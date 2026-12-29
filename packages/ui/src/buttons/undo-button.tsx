import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  I18nManager,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { readTickDelay, readTimeLeft } from '../dates-and-times/countdown'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import type { SharedWords } from '../design/language'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { CheckMark } from '../icons/check-mark'
import { Entrance } from '../motion/entrance'
import {
  MovingNumber,
  type NumberEffect,
  useNumberEffect,
} from '../motion/moving-number'
import { UndoButtonLine } from './undo-button-line'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    undoButton: UndoButtonWords
  }
}

interface UndoButtonWords extends Pick<SharedWords, 'undo'> {
  jobDone: string
  secondsToUndo: (seconds: number) => string
  undone: string
}

const englishWords = {
  jobDone: 'Done',
  // Only heard, with a screen reader.
  secondsToUndo(seconds: number) {
    return `${seconds} seconds to undo`
  },
  undone: 'Undone',
}

export type UndoButtonVariant =
  'primary' | 'destructive' | 'outline' | 'secondary'

export type UndoButtonSize = 'sm' | 'md' | 'lg'

type UndoButtonPhase = 'ready' | 'counting' | 'done'

interface UndoButtonProps {
  label: string
  onCommit: () => void
  counting?: boolean
  onCountingChange?: (isCounting: boolean) => void
  seconds?: number
  // The time stands still, and after it starts again in full.
  paused?: boolean
  undoLabel?: string
  doneLabel?: string
  startedLabel?: string
  undoneLabel?: string
  variant?: UndoButtonVariant
  size?: UndoButtonSize
  numberEffect?: NumberEffect
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface UndoCountdown {
  isCounting: boolean
  seconds: number
  onEnd: () => void
}

interface ButtonFaceProps {
  children: ReactNode
  isShown: boolean
  height: number
}

interface UndoMarkProps {
  color: string
}

export function UndoButton({
  label,
  onCommit,
  counting,
  onCountingChange,
  seconds = 5,
  paused = false,
  undoLabel,
  doneLabel,
  startedLabel,
  undoneLabel,
  variant = 'primary',
  size = 'md',
  numberEffect: ownNumberEffect,
  disabled = false,
  style,
}: UndoButtonProps) {
  const looks = useLooks(describeLooks)
  const numberEffect = useNumberEffect(ownNumberEffect)
  const design = useDesign()
  const words = useWords('undoButton', englishWords, {
    undo: undoLabel,
    jobDone: doneLabel,
    undone: undoneLabel,
  })
  const startedWords = startedLabel ?? words.secondsToUndo(seconds)
  const [storedCounting, setStoredCounting] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [spokenWords, setSpokenWords] = useState('')
  const pressedAt = useRef(0)

  const isCounting = counting ?? storedCounting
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
  const colors = pickColors(variant, design)
  const { height, paddingHorizontal } = pickMeasures(size, design)

  // All three faces keep their place, so the longest words hold the width open.
  const overFirstFace = { marginTop: -height }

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

  function changeCounting(isNowCounting: boolean) {
    setStoredCounting(isNowCounting)
    onCountingChange?.(isNowCounting)
  }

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

  function pickPlateLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.plate,
      { height, paddingHorizontal },
      pressed && looks.pressed,
      isBlocked && looks.disabled,
    ]
  }

  function pickFillColor(isPressed: boolean) {
    if (isPressed) {
      return colors.fillPressed
    }

    return colors.fill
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

  function renderPlate({ pressed }: PressableStateCallbackType) {
    return (
      <>
        <Animated.View
          style={[
            looks.layer,
            { backgroundColor: pickFillColor(pressed) },
            describeFill(openness),
          ]}
        />

        <Animated.View
          style={[looks.layer, looks.hole, describeHole(openness, height)]}
        />

        <Animated.View
          style={[
            looks.layer,
            looks.hairline,
            variant != 'outline' && { opacity: openness },
          ]}
        />

        <Animated.View style={[looks.layer, { opacity: openness }]}>
          <UndoButtonLine
            color={colors.line}
            cornerRadius={design.radiusMedium}
            height={height}
            isCounting={isTimeRunning}
            seconds={seconds}
            secondsLeft={secondsLeft}
          />
        </Animated.View>

        <ButtonFace height={height} isShown={phase == 'ready'}>
          <Text numberOfLines={1} style={[looks.label, { color: colors.ink }]}>
            {label}
          </Text>
        </ButtonFace>

        <View style={overFirstFace}>
          <ButtonFace height={height} isShown={phase == 'counting'}>
            <UndoMark color={design.foreground} />

            <Text numberOfLines={1} style={looks.label}>
              {words.undo}
            </Text>

            {numberEffect == 'none' && (
              <Entrance key={secondsLeft} preset="rise">
                <Text style={[looks.label, looks.seconds]}>{secondsLeft}</Text>
              </Entrance>
            )}

            {numberEffect != 'none' && (
              <MovingNumber
                effect={numberEffect}
                style={[looks.label, looks.seconds]}
              >
                {String(secondsLeft)}
              </MovingNumber>
            )}
          </ButtonFace>
        </View>

        <View style={overFirstFace}>
          <ButtonFace height={height} isShown={phase == 'done'}>
            <CheckMark color={colors.ink} />

            <Text
              numberOfLines={1}
              style={[looks.label, { color: colors.ink }]}
            >
              {words.jobDone}
            </Text>
          </ButtonFace>
        </View>
      </>
    )
  }

  return (
    <View style={style}>
      <Pressable
        accessibilityLabel={pickSpokenName()}
        accessibilityRole="button"
        accessibilityState={{ disabled: isBlocked }}
        disabled={isBlocked}
        hitSlop={readTouchMargin(height)}
        onPress={handlePress}
        style={pickPlateLook}
      >
        {renderPlate}
      </Pressable>

      <Announcement words={pickAnnouncement()} />
    </View>
  )
}

function ButtonFace({ children, isShown, height }: ButtonFaceProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const [presence] = useState(function createPresence() {
    return new Animated.Value(Number(isShown))
  })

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

  return (
    <Animated.View
      aria-hidden={true}
      style={[
        looks.face,
        { height, opacity: presence, transform: [{ translateY: lift }] },
      ]}
    >
      {children}
    </Animated.View>
  )
}

function UndoMark({ color }: UndoMarkProps) {
  const looks = useLooks(describeLooks)
  const direction = useDirection()
  const isRightToLeft = direction == 'rtl' || I18nManager.isRTL

  return (
    <View style={isRightToLeft && looks.mirrored}>
      <Svg fill="none" height={MARK_SIDE} viewBox="0 0 16 16" width={MARK_SIDE}>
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

const SECOND = 1000
const DONE_MILLISECONDS = 1800
const DOUBLE_PRESS_MILLISECONDS = 400
const OPEN_MILLISECONDS = 300
const FACE_MILLISECONDS = 160
const FACE_DELAY_MILLISECONDS = 110
const FACE_LIFT = 6
const MARK_SIDE = 16
const COMFORTABLE_TOUCH_HEIGHT = 44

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

      const endsAt = Date.now() + seconds * SECOND
      let nextTick: ReturnType<typeof setTimeout>

      function tick() {
        const timeLeft = readTimeLeft(endsAt, Date.now())

        if (timeLeft == 0) {
          latestOnEnd.current()
          return
        }

        setSecondsLeft(Math.ceil(timeLeft / SECOND))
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
  const [openness] = useState(function createOpenness() {
    return new Animated.Value(Number(isOpen))
  })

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

// Behind the finished hole the fill would shine through at the round corners.
function describeFill(openness: Animated.Value) {
  const opacity = openness.interpolate({
    inputRange: [0, 0.95, 1],
    outputRange: [1, 1, 0],
  })

  return { opacity }
}

// The hole grows from the middle of the button out to its edge. While it is only
// a slit it is see-through, or it would strike out the words.
function describeHole(openness: Animated.Value, height: number) {
  const inset = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [height / 2, 0],
  })

  const opacity = openness.interpolate({
    inputRange: [0, 0.2, 0.5, 1],
    outputRange: [0, 0, 1, 1],
  })

  return { top: inset, bottom: inset, start: inset, end: inset, opacity }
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

function pickMeasures(size: UndoButtonSize, design: Design) {
  switch (size) {
    case 'sm':
      return {
        height: design.controlHeightSmall,
        paddingHorizontal: design.buttonPaddingSmall,
      }

    case 'md':
      return {
        height: design.controlHeight,
        paddingHorizontal: design.buttonPaddingHorizontal,
      }

    case 'lg':
      return {
        height: design.controlHeightLarge,
        paddingHorizontal: design.buttonPaddingLarge,
      }
  }
}

function pickColors(variant: UndoButtonVariant, design: Design) {
  switch (variant) {
    case 'primary':
      return {
        fill: design.primary,
        fillPressed: design.primaryPressed,
        ink: design.primaryForeground,
        line: design.primaryInk,
      }

    case 'destructive':
      return {
        fill: design.destructive,
        fillPressed: design.destructivePressed,
        ink: design.destructiveForeground,
        line: design.destructive,
      }

    case 'outline':
      return {
        fill: design.background,
        fillPressed: design.accent,
        ink: design.foreground,
        line: design.primaryInk,
      }

    case 'secondary':
      return {
        fill: design.secondary,
        fillPressed: design.secondaryPressed,
        ink: design.secondaryForeground,
        line: design.primaryInk,
      }
  }
}

function readTouchMargin(height: number): number {
  const missingHeight = COMFORTABLE_TOUCH_HEIGHT - height

  return Math.max(missingHeight / 2, 0)
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    plate: {
      borderRadius: design.radiusMedium,
      userSelect: 'none',
    },
    pressed: {
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusMedium,
    },
    hole: {
      backgroundColor: design.background,
    },
    hairline: {
      borderWidth: 1,
      borderColor: design.border,
    },
    face: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    seconds: {
      color: design.mutedForeground,
      fontVariant: ['tabular-nums'],
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
  })

  return looks
}

prepareLooks(describeLooks)
