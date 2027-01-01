import { useEffect } from 'react'
import { Animated, Easing } from 'react-native'
import { useAnimatedValue } from 'touchmade/parts/use-animated-value'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

// Runs from 0 to 1 each time the count changes, and rests at 1. For people who
// chose less motion it always rests.
export function useReplay(playCount: number, milliseconds: number) {
  const progress = useAnimatedValue(1)
  const isMotionReduced = useReducedMotion()

  useEffect(
    function replay() {
      if (playCount == 0 || isMotionReduced) {
        return
      }

      progress.setValue(0)

      const movement = Animated.timing(progress, {
        toValue: 1,
        duration: milliseconds,
        easing: glide,
        useNativeDriver: false,
      })

      movement.start()

      return function finishAtOnce() {
        movement.stop()
        progress.setValue(1)
      }
    },
    [playCount, isMotionReduced, milliseconds, progress],
  )

  return progress
}

const glide = Easing.bezier(0.3, 0.7, 0.2, 1)
