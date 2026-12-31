import { useEffect } from 'react'
import { Animated, Easing } from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import type { AvatarSize } from '../people-look'

const ARRIVAL_MILLISECONDS = 1100
const glide = Easing.bezier(0.2, 0.7, 0.1, 1)

// Goes from 0 to 1 once. Only a large picture moves: in a list, forty of them
// would move each time somebody scrolls.
export function usePlanArrival(size: AvatarSize) {
  const timeScale = useTimeScale()
  const arrival = useAnimatedValue(0)
  const isMoving = size == 'xl' && timeScale > 0

  useEffect(
    function arriveOnce() {
      if (isMoving == false) {
        arrival.setValue(1)
        return
      }

      const arriving = Animated.timing(arrival, {
        toValue: 1,
        duration: ARRIVAL_MILLISECONDS * timeScale,
        easing: glide,
        useNativeDriver: canUseNativeDriver(),
      })

      arriving.start()

      return function stopArriving() {
        arriving.stop()
      }
    },
    [arrival, isMoving, timeScale],
  )

  return { arrival, isMoving }
}
