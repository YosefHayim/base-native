import { useEffect } from 'react'
import { Animated } from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from './use-animated-value'
import { useReducedMotion } from './use-reduced-motion'

interface Glide {
  place: Animated.Value
  to: number
  isMotionReduced: boolean
}

// A row that gets another place in a list moves there instead of jumping.
export function useGlidingPlace(top: number): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const place = useAnimatedValue(top)

  useEffect(
    function glideToPlace() {
      const glide = createGlide({ place, to: top, isMotionReduced })

      glide.start()

      return function stopGlide() {
        glide.stop()
      }
    },
    [isMotionReduced, place, top],
  )

  return place
}

export function createGlide({ place, to, isMotionReduced }: Glide) {
  if (isMotionReduced) {
    return Animated.timing(place, {
      toValue: to,
      duration: 0,
      useNativeDriver: canUseNativeDriver(),
    })
  }

  return Animated.spring(place, {
    toValue: to,
    stiffness: 170,
    damping: 24,
    mass: 1,
    useNativeDriver: canUseNativeDriver(),
  })
}
