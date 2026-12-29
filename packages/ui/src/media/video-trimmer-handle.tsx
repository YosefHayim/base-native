import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type KeyDownEvent,
  Platform,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { FILM_HEIGHT, writePercent } from './video-trimmer-film'
import {
  readShare,
  type TrimHandle,
  type TrimRange,
  writeTime,
} from './video-trimmer-rules'

interface MovableProps {
  label: string
  seconds: number
  duration: number
  frameRate: number
  // The furthest this one can go.
  limits: TrimRange
  disabled: boolean
  // In seconds, or without an end for the first and the last place.
  onStep: (seconds: number) => void
  onFocus?: () => void
}

interface TrimHandleProps extends MovableProps {
  handle: TrimHandle
  held: boolean
}

interface PlayheadProps extends MovableProps {
  filmWidth: number
  playing: boolean
  hidden: boolean
}

export const HANDLE_WIDTH = 16

// A player tells its time a few times a second. A longer step is a jump.
const LONGEST_GLIDE_SECONDS = 0.6

export function FilmHandle({ handle, held, ...movable }: TrimHandleProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const spokenProps = useSpokenSlider(movable)
  const share = readShare(movable.seconds, movable.duration)
  const [hold] = useState(function createHold() {
    return new Animated.Value(0)
  })

  useEffect(
    function answerFinger() {
      const change = Animated.timing(hold, {
        toValue: Number(held),
        duration: HOLD_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      change.start()
    },
    [held, hold, timeScale],
  )

  const gripHeight = hold.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.7],
  })

  let place: ViewStyle = { start: writePercent(share) }

  if (handle == 'start') {
    place = { end: writePercent(1 - share) }
  }

  return (
    <View
      {...spokenProps}
      style={[
        looks.handle,
        handle == 'start' && looks.startHandle,
        handle == 'end' && looks.endHandle,
        place,
      ]}
    >
      <Animated.View
        style={[looks.grip, { transform: [{ scaleY: gripHeight }] }]}
      />
    </View>
  )
}

export function Playhead({
  filmWidth,
  playing,
  hidden,
  ...movable
}: PlayheadProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const spokenProps = useSpokenSlider(movable)
  const { seconds, duration } = movable
  const lastSeconds = useRef(seconds)
  const [shownSeconds] = useState(function createShownSeconds() {
    return new Animated.Value(seconds)
  })

  useEffect(
    function followPlayer() {
      const passed = seconds - lastSeconds.current

      lastSeconds.current = seconds

      const isJump = passed <= 0 || passed > LONGEST_GLIDE_SECONDS

      if (playing == false || isJump || isMotionReduced) {
        shownSeconds.setValue(seconds)
        return
      }

      const glide = Animated.timing(shownSeconds, {
        toValue: seconds,
        duration: passed * 1000,
        easing: Easing.linear,
        isInteraction: false,
        useNativeDriver: canUseNativeDriver(),
      })

      glide.start()
    },
    [isMotionReduced, playing, seconds, shownSeconds],
  )

  function describePlace() {
    if (filmWidth == 0 || duration <= 0) {
      return { start: writePercent(readShare(seconds, duration)) }
    }

    const shift = shownSeconds.interpolate({
      inputRange: [0, duration],
      outputRange: [0, filmWidth],
      extrapolate: 'clamp',
    })

    return { start: 0, transform: [{ translateX: shift }] }
  }

  return (
    <Animated.View
      {...spokenProps}
      style={[looks.playhead, hidden && looks.hidden, describePlace()]}
    />
  )
}

function useSpokenSlider({
  label,
  seconds,
  duration,
  frameRate,
  limits,
  disabled,
  onStep,
  onFocus,
}: MovableProps) {
  const oneFrame = 1 / frameRate

  function handleKeyDown(event: KeyDownEvent) {
    const step = readKeyStep(event.nativeEvent.key, oneFrame)

    if (step == 0 || disabled) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()
    onStep(step)
  }

  function handleAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      onStep(oneFrame)
    }

    if (event.nativeEvent.actionName == 'decrement') {
      onStep(-oneFrame)
    }
  }

  // A phone takes only whole numbers here, so it gets the words alone.
  function describeValue() {
    if (Platform.OS != 'web') {
      return { text: writeTime(seconds) }
    }

    return {
      min: limits.start,
      max: Math.min(limits.end, duration),
      now: seconds,
      text: writeTime(seconds),
    }
  }

  function pickTabIndex() {
    if (disabled) {
      return -1
    }

    return 0
  }

  return {
    accessibilityActions: STEP_ACTIONS,
    accessibilityLabel: label,
    accessibilityState: { disabled },
    accessibilityValue: describeValue(),
    accessible: true,
    onAccessibilityAction: handleAction,
    onKeyDown: handleKeyDown,
    role: 'slider',
    tabIndex: pickTabIndex(),
    ...(onFocus != null && { onFocus }),
  } as const
}

const STEP_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]
const HOLD_MILLISECONDS = 140
const PLAYHEAD_WIDTH = 5
const PLAYHEAD_OVERHANG = 5

// The time of a film runs to the right in every language.
function readKeyStep(key: string, oneFrame: number): number {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return oneFrame

    case 'ArrowLeft':
    case 'ArrowDown':
      return -oneFrame

    case 'PageUp':
      return 1

    case 'PageDown':
      return -1

    case 'Home':
      return Number.NEGATIVE_INFINITY

    case 'End':
      return Number.POSITIVE_INFINITY

    default:
      return 0
  }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    handle: {
      position: 'absolute',
      top: 0,
      width: HANDLE_WIDTH,
      height: FILM_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.primary,
      outlineOffset: 2,
      pointerEvents: 'none',
    },
    startHandle: {
      borderTopStartRadius: design.radiusLarge,
      borderBottomStartRadius: design.radiusLarge,
    },
    endHandle: {
      borderTopEndRadius: design.radiusLarge,
      borderBottomEndRadius: design.radiusLarge,
    },
    grip: {
      width: 2.5,
      height: 16,
      borderRadius: 2,
      backgroundColor: design.primaryForeground,
    },
    playhead: {
      position: 'absolute',
      top: -PLAYHEAD_OVERHANG,
      width: PLAYHEAD_WIDTH,
      height: FILM_HEIGHT + PLAYHEAD_OVERHANG * 2,
      marginStart: -PLAYHEAD_WIDTH / 2,
      borderWidth: 1,
      borderColor: PLAYHEAD_EDGE,
      borderRadius: PLAYHEAD_WIDTH / 2,
      backgroundColor: PLAYHEAD_INK,
      pointerEvents: 'none',
    },
    hidden: {
      opacity: 0,
    },
  })

  return looks
}

// Has to stand out on every picture, light or dark, so it brings its own edge.
const PLAYHEAD_INK = '#ffffff'
const PLAYHEAD_EDGE = 'rgba(0, 0, 0, 0.55)'

prepareLooks(describeLooks)
