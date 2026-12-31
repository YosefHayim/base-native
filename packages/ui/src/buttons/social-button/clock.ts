import { createContext, useContext, useEffect } from 'react'
import { Animated, Easing } from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'

interface LoadingClockPlan {
  milliseconds: number
  // The moment that is shown, standing still, to people who want less motion.
  stillAt: number
}

// 1 is the normal speed, 0.25 plays everything four times slower.
export const socialButtonSpeed = createContext(1)

// Runs from 0 to 1 again and again.
export function useLoadingClock({
  milliseconds,
  stillAt,
}: LoadingClockPlan): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const speed = useContext(socialButtonSpeed)
  const clock = useAnimatedValue(0)

  useEffect(
    function runClock() {
      if (isMotionReduced) {
        clock.setValue(stillAt)

        return undefined
      }

      const turn = Animated.timing(clock, {
        toValue: 1,
        duration: milliseconds / speed,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      })

      const turns = Animated.loop(turn)

      turns.start()

      return function stopClock() {
        turns.stop()
        clock.setValue(0)
      }
    },
    [clock, isMotionReduced, milliseconds, speed, stillAt],
  )

  return clock
}

// Turns a plain sum into a movement the phone can run without JavaScript.
export function followClock(
  clock: Animated.Value,
  measureAt: (share: number) => number,
) {
  return clock.interpolate({
    inputRange: SAMPLED_SHARES,
    outputRange: SAMPLED_SHARES.map(measureAt),
  })
}

const SAMPLE_COUNT = 80

const SAMPLED_SHARES = Array.from(
  { length: SAMPLE_COUNT + 1 },
  function toShare(_unused, sampleNumber) {
    return sampleNumber / SAMPLE_COUNT
  },
)
