import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { canUseNativeDriver } from 'touchmade/native-driver'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

const CLOSE_MILLISECONDS = 70
const OPEN_MILLISECONDS = 110
const SHORTEST_PAUSE = 2300
const PAUSE_DIFFERENCE = 4200

// How far the lids are down, from 0 to 1. Uneven pauses, so people in a list
// never blink together.
export function useBlinking() {
  const isMotionReduced = useReducedMotion()
  const [closedness] = useState(function createClosedness() {
    return new Animated.Value(0)
  })

  useEffect(
    function blinkNowAndThen() {
      if (isMotionReduced) {
        return undefined
      }

      let nextBlink = setTimeout(blink, pickPause())

      function blink() {
        Animated.sequence([
          moveTo(closedness, 1, CLOSE_MILLISECONDS),
          Animated.delay(CLOSE_MILLISECONDS),
          moveTo(closedness, 0, OPEN_MILLISECONDS),
        ]).start()
        nextBlink = setTimeout(blink, pickPause())
      }

      return function stopBlinking() {
        clearTimeout(nextBlink)
        closedness.setValue(0)
      }
    },
    [isMotionReduced, closedness],
  )

  return closedness
}

export function moveTo(
  value: Animated.Value,
  place: number,
  milliseconds: number,
) {
  return Animated.timing(value, {
    toValue: place,
    duration: milliseconds,
    easing: Easing.inOut(Easing.sin),
    useNativeDriver: canUseNativeDriver(),
  })
}

function pickPause() {
  return SHORTEST_PAUSE + Math.random() * PAUSE_DIFFERENCE
}
