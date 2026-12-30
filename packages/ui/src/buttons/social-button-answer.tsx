import { type ReactNode, useEffect } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { CheckMark } from '../icons/check-mark'
import { SoftSpot } from './social-button-light'
import { LIGHT_LEAVES_MILLISECONDS, useFade } from './social-button-status'

interface DoneCheckProps {
  ink: string
  isShown: boolean
  hasLight: boolean
}

interface GrowingCheckProps {
  ink: string
  hasLight: boolean
}

interface FailureRingProps {
  isShown: boolean
  radius: number
}

interface FailureShakeProps {
  children: ReactNode
  hasFailed: boolean
}

// The light of the waiting gathers where the logo was, spreads once, and leaves a
// check behind. A button without light shows only the check.
export function DoneCheck({ ink, isShown, hasLight }: DoneCheckProps) {
  const styles = useStyles(createStyles)
  const { isPresent, opacity } = useFade(isShown)

  if (isPresent == false) {
    return null
  }

  return (
    <Animated.View aria-hidden style={[styles.done, { opacity }]}>
      <GrowingCheck hasLight={hasLight} ink={ink} />
    </Animated.View>
  )
}

function GrowingCheck({ ink, hasLight }: GrowingCheckProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const progress = useAnimatedValue(0)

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
    <View style={styles.check}>
      {hasLight && (
        <Animated.View style={[styles.spread, spreadLook]}>
          <SoftSpot color={ink} radius={SPREAD_RADIUS} />
        </Animated.View>
      )}

      <Animated.View style={[styles.window, windowLook]}>
        <Animated.View style={checkLook}>
          <View style={styles.largerCheck}>
            <CheckMark color={ink} />
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  )
}

export function FailureRing({ isShown, radius }: FailureRingProps) {
  const styles = useStyles(createStyles)
  const { isPresent, opacity } = useFade(isShown, LIGHT_LEAVES_MILLISECONDS)

  if (isPresent == false) {
    return null
  }

  return (
    <Animated.View
      style={[
        styles.failure,
        { borderRadius: radius + FAILURE_DISTANCE, opacity },
      ]}
    />
  )
}

// A small calm no, like a slowly shaken head.
export function FailureShake({ children, hasFailed }: FailureShakeProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const shake = useAnimatedValue(0)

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
    <Animated.View style={[styles.content, { transform: [{ translateX }] }]}>
      {children}
    </Animated.View>
  )
}

const CHECK_SIDE = 20
const SPREAD_RADIUS = 24
const FAILURE_DISTANCE = 3

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    done: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      overflow: 'hidden',
      pointerEvents: 'none',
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
    },
  })

  return styles
}

prepareStyles(createStyles)
