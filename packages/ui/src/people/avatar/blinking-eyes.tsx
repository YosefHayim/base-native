import { type ReactNode, useEffect } from 'react'
import { Animated, StyleSheet } from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'

interface BlinkingEyesProps {
  // How far down the drawing the eyes are, from 0 to 96.
  eyeLine: number
  blinks: boolean
  children: ReactNode
}

const DRAWING_HEIGHT = 96
const SHORTEST_PAUSE = 2400
const LONGEST_PAUSE = 6800
const CLOSE_MILLISECONDS = 70
const CLOSED_MILLISECONDS = 50
const OPEN_MILLISECONDS = 130

// Lay it over the drawing, with only the eyes inside.
export function BlinkingEyes({ eyeLine, blinks, children }: BlinkingEyesProps) {
  const isMotionReduced = useReducedMotion()
  const isStill = blinks == false || isMotionReduced
  const openness = useAnimatedValue(1)

  useEffect(
    function blinkNowAndThen() {
      if (isStill) {
        return
      }

      const blink = Animated.sequence([
        Animated.timing(openness, {
          toValue: 0.18,
          duration: CLOSE_MILLISECONDS,
          useNativeDriver: canUseNativeDriver(),
        }),
        Animated.timing(openness, {
          toValue: 1,
          delay: CLOSED_MILLISECONDS,
          duration: OPEN_MILLISECONDS,
          useNativeDriver: canUseNativeDriver(),
        }),
      ])
      let nextBlink = setTimeout(blinkOnce, pickPause())

      function blinkOnce() {
        blink.reset()
        blink.start()
        nextBlink = setTimeout(blinkOnce, pickPause())
      }

      return function stopBlinking() {
        clearTimeout(nextBlink)
        blink.stop()
        openness.setValue(1)
      }
    },
    [isStill, openness],
  )

  const eyeLinePercent = (eyeLine / DRAWING_HEIGHT) * 100
  const eyeStyle = {
    transformOrigin: ['50%', `${eyeLinePercent}%`, 0],
    transform: [{ scaleY: openness }],
  }

  return (
    <Animated.View style={[StyleSheet.absoluteFill, eyeStyle]}>
      {children}
    </Animated.View>
  )
}

// Uneven pauses, so people in a list never blink together.
function pickPause() {
  return SHORTEST_PAUSE + Math.random() * (LONGEST_PAUSE - SHORTEST_PAUSE)
}
