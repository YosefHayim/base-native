import { useEffect, useRef } from 'react'
import { Animated } from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'

// A calm app takes 1.6 times as long, which still is under half a second.
const MOVE_MILLISECONDS = 300

// Goes from 0 to 1 once, each time "moveOn" changes. It rests at 1, and the
// first screen doesn't move. With less motion it stays at rest.
export function useIconMove(moveOn: unknown): Animated.Value {
  const progress = useAnimatedValue(1)
  const timeScale = useTimeScale()
  const lastMoveOn = useRef(moveOn)

  useEffect(
    function moveOnce() {
      if (lastMoveOn.current == moveOn) {
        return
      }

      lastMoveOn.current = moveOn

      if (timeScale == 0) {
        return
      }

      progress.setValue(0)

      const move = Animated.timing(progress, {
        toValue: 1,
        duration: MOVE_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      move.start()

      return function stopAtRest() {
        move.stop()
        progress.setValue(1)
      }
    },
    [moveOn, timeScale, progress],
  )

  return progress
}
