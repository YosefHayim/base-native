import { useEffect, useRef, useState } from 'react'
import { Animated, Easing } from 'react-native'

import {
  type GlowLightProps,
  type GlowLine,
  GlowSheet,
  listGlowLines,
} from './glow-border-strokes'
import { MovingPath } from './moving-drawing'

export function GlowLight({
  box,
  outline,
  color,
  thickness,
  milliseconds,
  isPaused,
}: GlowLightProps) {
  const passedShare = useRef(0)
  const [clock] = useState(function createClock() {
    return new Animated.Value(0)
  })

  useEffect(
    function runAround() {
      if (isPaused) {
        return
      }

      function planRound(startShare: number) {
        return Animated.timing(clock, {
          toValue: 1,
          duration: milliseconds * (1 - startShare),
          easing: Easing.linear,
          isInteraction: false,
          // The place on the line is not a style, and a phone moves only
          // styles outside JavaScript.
          useNativeDriver: false,
        })
      }

      clock.setValue(passedShare.current)

      planRound(passedShare.current).start(function goOn({ finished }) {
        if (finished) {
          clock.setValue(0)
          Animated.loop(planRound(0)).start()
        }
      })

      return function stopHere() {
        clock.stopAnimation(function rememberShare(share) {
          passedShare.current = share
        })
      }
    },
    [clock, isPaused, milliseconds],
  )

  const place = clock.interpolate({
    inputRange: [0, 1],
    outputRange: [outline.length, 0],
  })

  const lines = listGlowLines({
    length: outline.length,
    thickness,
    strokeCount: STROKE_COUNT,
  })

  return (
    <GlowSheet box={box}>
      {lines.map(function drawLine({ id, stroke, width, opacity }: GlowLine) {
        return (
          <MovingPath
            d={outline.path}
            fill="none"
            key={id}
            stroke={color}
            strokeDasharray={stroke.dashes}
            strokeDashoffset={place}
            strokeOpacity={opacity}
            strokeWidth={width}
          />
        )
      })}
    </GlowSheet>
  )
}

// JavaScript moves each of them here, so there are fewer than in a browser.
const STROKE_COUNT = 12
