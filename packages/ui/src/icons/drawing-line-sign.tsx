import { useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { LineSign } from './line-sign'
import { type LineSignProps, listStrokes } from './line-sign-strokes'

const DRAWING_MILLISECONDS = 200

// Draws the sign line after line, like a pen. When it is done, the usual sign
// takes its place.
export function DrawingLineSign(sign: LineSignProps) {
  const timeScale = useTimeScale()
  const drawnShare = useAnimatedValue(0)
  const [isDrawn, setIsDrawn] = useState(false)

  useEffect(
    function drawSign() {
      const drawing = Animated.timing(drawnShare, {
        toValue: 1,
        duration: DRAWING_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      drawing.start(function showUsualSign({ finished }) {
        if (finished) {
          setIsDrawn(true)
        }
      })

      return function stopDrawing() {
        drawing.stop()
      }
    },
    [drawnShare, timeScale],
  )

  if (isDrawn || timeScale == 0) {
    return <LineSign {...sign} />
  }

  const strokes = listTimedStrokes(sign)

  return (
    <View
      aria-hidden={true}
      style={[styles.neverMirrored, { width: sign.size, height: sign.size }]}
    >
      {strokes.map(function drawStroke(stroke) {
        const { key, look, angle, length } = stroke
        const inputRange = [stroke.startShare, stroke.endShare]

        const grown = drawnShare.interpolate({
          inputRange,
          outputRange: [0, 1],
          extrapolate: 'clamp',
        })

        // A view grows from its middle, so it moves along while it grows.
        const shift = drawnShare.interpolate({
          inputRange,
          outputRange: [-length / 2, 0],
          extrapolate: 'clamp',
        })

        const transform = [
          { rotate: `${angle}rad` },
          { translateX: shift },
          { scaleX: grown },
        ]

        return <Animated.View key={key} style={[look, { transform }]} />
      })}
    </View>
  )
}

// Each line has its share of the time, as long as it is compared to the others.
function listTimedStrokes(sign: LineSignProps) {
  const strokes = listStrokes(sign)

  let wholeLength = 0

  for (const stroke of strokes) {
    wholeLength += stroke.length
  }

  const timedStrokes = []
  let drawnLength = 0

  for (const stroke of strokes) {
    const startShare = drawnLength / wholeLength

    drawnLength += stroke.length

    const endShare = drawnLength / wholeLength

    timedStrokes.push({ ...stroke, startShare, endShare })
  }

  return timedStrokes
}

const styles = StyleSheet.create({
  neverMirrored: {
    direction: 'ltr',
  },
})
