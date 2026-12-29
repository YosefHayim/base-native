import { type ReactNode, useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { CheckMark } from '../icons/check-mark'
import { SoftSpot } from './social-button-light'
import { LIGHT_LEAVES_MILLISECONDS, useFade } from './social-button-status'

interface DoneAnswerProps {
  ink: string
  isShown: boolean
  label: string | null
}

interface FailureRingProps {
  isShown: boolean
  radius: number
}

interface FailureShakeProps {
  children: ReactNode
  hasFailed: boolean
}

// The light of the waiting gathers in the middle, spreads once, and leaves a
// check behind.
export function DoneAnswer({ ink, isShown, label }: DoneAnswerProps) {
  const looks = useLooks(describeLooks)
  const { isPresent, opacity } = useFade(isShown)

  if (isPresent == false) {
    return null
  }

  return (
    <Animated.View aria-hidden style={[looks.done, { opacity }]}>
      <GrowingCheck ink={ink} />

      {label != null && (
        <Text numberOfLines={1} style={[looks.words, { color: ink }]}>
          {label}
        </Text>
      )}
    </Animated.View>
  )
}

function GrowingCheck({ ink }: { ink: string }) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [progress] = useState(function createProgress() {
    return new Animated.Value(0)
  })

  useEffect(
    function growCheck() {
      if (isMotionReduced) {
        progress.setValue(1)

        return undefined
      }

      const growing = Animated.timing(progress, {
        toValue: 1,
        delay: 80 * timeScale,
        duration: 680 * timeScale,
        easing: Easing.bezier(0.2, 0.7, 0.2, 1),
        useNativeDriver: canUseNativeDriver(),
      })

      growing.start()

      return function stopGrowing() {
        growing.stop()
      }
    },
    [isMotionReduced, progress, timeScale],
  )

  const spreadLook = {
    opacity: progress.interpolate({
      inputRange: [0, 0.2, 1],
      outputRange: [0, 0.45, 0],
    }),
    transform: [
      {
        scale: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0.2, 3.4],
        }),
      },
    ],
  }

  // The window opens from the start of the stroke, and the check stands still.
  const windowLook = {
    transform: [
      {
        translateX: progress.interpolate({
          inputRange: [0, 0.2, 0.8, 1],
          outputRange: [-CHECK_SIDE, -CHECK_SIDE, 0, 0],
        }),
      },
    ],
  }

  const checkLook = {
    transform: [
      {
        translateX: progress.interpolate({
          inputRange: [0, 0.2, 0.8, 1],
          outputRange: [CHECK_SIDE, CHECK_SIDE, 0, 0],
        }),
      },
    ],
  }

  return (
    <View style={looks.check}>
      <Animated.View style={[looks.spread, spreadLook]}>
        <SoftSpot color={ink} radius={SPREAD_RADIUS} />
      </Animated.View>

      <Animated.View style={[looks.window, windowLook]}>
        <Animated.View style={checkLook}>
          <View style={looks.largerCheck}>
            <CheckMark color={ink} />
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  )
}

export function FailureRing({ isShown, radius }: FailureRingProps) {
  const looks = useLooks(describeLooks)
  const { isPresent, opacity } = useFade(isShown, LIGHT_LEAVES_MILLISECONDS)

  if (isPresent == false) {
    return null
  }

  return (
    <Animated.View
      style={[
        looks.failure,
        { borderRadius: radius + FAILURE_DISTANCE, opacity },
      ]}
    />
  )
}

// A small calm no, like a slowly shaken head.
export function FailureShake({ children, hasFailed }: FailureShakeProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [shake] = useState(function createShake() {
    return new Animated.Value(0)
  })

  useEffect(
    function shakeOnce() {
      if (hasFailed == false || isMotionReduced) {
        return undefined
      }

      shake.setValue(0)

      const shaking = Animated.timing(shake, {
        toValue: 1,
        duration: 520 * timeScale,
        easing: Easing.out(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      shaking.start()

      return function stopShaking() {
        shaking.stop()
        shake.setValue(0)
      }
    },
    [hasFailed, isMotionReduced, shake, timeScale],
  )

  const translateX = shake.interpolate({
    inputRange: [0, 0.2, 0.45, 0.7, 1],
    outputRange: [0, -4, 3, -1.5, 0],
  })

  return (
    <Animated.View style={[looks.content, { transform: [{ translateX }] }]}>
      {children}
    </Animated.View>
  )
}

const CHECK_SIDE = 20
const SPREAD_RADIUS = 24
const FAILURE_DISTANCE = 3

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    done: {
      ...StyleSheet.absoluteFill,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.actionGap,
      borderRadius: design.radiusMedium,
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    words: {
      flexShrink: 1,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    check: {
      width: CHECK_SIDE,
      height: CHECK_SIDE,
    },
    spread: {
      position: 'absolute',
      top: CHECK_SIDE / 2 - SPREAD_RADIUS,
      left: CHECK_SIDE / 2 - SPREAD_RADIUS,
    },
    window: {
      width: CHECK_SIDE,
      height: CHECK_SIDE,
      overflow: 'hidden',
    },
    largerCheck: {
      width: CHECK_SIDE,
      height: CHECK_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      transform: [{ scale: 1.2 }],
    },
    failure: {
      position: 'absolute',
      top: -1 - FAILURE_DISTANCE,
      bottom: -1 - FAILURE_DISTANCE,
      start: -1 - FAILURE_DISTANCE,
      end: -1 - FAILURE_DISTANCE,
      borderWidth: 1.5,
      borderColor: design.destructive,
      pointerEvents: 'none',
    },
    content: {
      flexDirection: 'row',
      flexShrink: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
    },
  })

  return looks
}

prepareLooks(describeLooks)
