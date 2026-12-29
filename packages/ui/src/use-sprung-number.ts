import { useEffect, useState } from 'react'
import { Animated } from 'react-native'

import { useReducedMotion } from './use-reduced-motion'

interface SprungNumber {
  target: number
  // Under a finger the number follows closely, let go it swings to its place.
  isHeld: boolean
}

// For a drawing that needs the number itself, so the movement is read on every
// frame.
export function useSprungNumber({ target, isHeld }: SprungNumber): number {
  const isMotionReduced = useReducedMotion()
  const [shownNumber, setShownNumber] = useState(target)
  const [movingNumber] = useState(function createMovingNumber() {
    return new Animated.Value(target)
  })

  useEffect(
    function followMovement() {
      const listener = movingNumber.addListener(function showNumber(moved) {
        setShownNumber(moved.value)
      })

      return function stopFollowing() {
        movingNumber.removeListener(listener)
      }
    },
    [movingNumber],
  )

  useEffect(
    function moveToTarget() {
      if (isMotionReduced) {
        movingNumber.setValue(target)
        return
      }

      const movement = Animated.spring(movingNumber, {
        ...pickSpring(isHeld),
        toValue: target,
        restDisplacementThreshold: 0.01,
        restSpeedThreshold: 0.01,
        useNativeDriver: false,
      })

      movement.start()
    },
    [isHeld, isMotionReduced, movingNumber, target],
  )

  return shownNumber
}

function pickSpring(isHeld: boolean) {
  if (isHeld) {
    return { stiffness: 1400, damping: 72, mass: 1 }
  }

  return { stiffness: 260, damping: 24, mass: 1 }
}
