import { processColor, StyleSheet, View } from 'react-native'

import { keepsLeftOnLeft } from '../device/keeps-left-on-left'
import { listStrokes } from './line-sign-strokes'
import { splitColorNumber } from './split-color'
import type { StraightLinesProps } from './straight-lines-props'

// On a phone each line is a thin view that is turned, so it needs no drawing
// library.
export function StraightLines({
  lines,
  squareSide,
  thickness,
  width,
  height,
  color,
  isTurned = false,
}: StraightLinesProps) {
  const size = Math.min(width, height)

  // Where two lines meet, a see through color would show twice. So the lines
  // are solid, and the whole drawing is faded.
  const colorNumber = processColor(color)
  let lineColor = color
  let opacity = 1

  if (typeof colorNumber == 'number') {
    const parts = splitColorNumber(colorNumber)

    lineColor = parts.solidColor
    opacity = parts.opacity
  }

  // Inside a faded button, Android fades each line on its own, which leaves
  // dark spots where they meet. As one picture, the lines fade together.
  return (
    <View
      accessibilityElementsHidden={true}
      aria-hidden={true}
      importantForAccessibility="no-hide-descendants"
      needsOffscreenAlphaCompositing={true}
      renderToHardwareTextureAndroid={true}
      // Right to left would move the lines and not turn them.
      style={[
        keepsLeftOnLeft(),
        styles.frame,
        { width, height, opacity },
        isTurned && styles.turned,
      ]}
    >
      <View style={{ width: size, height: size }}>
        {lines.flatMap(function drawLine(corners) {
          const points = corners.map(function readPoint([x, y]) {
            return { x, y }
          })
          const strokes = listStrokes({
            corners: points,
            squareSide,
            thickness,
            size,
            color: lineColor,
          })

          return strokes.map(function drawStroke({ key, look, angle }) {
            // A phone rounds left and top to whole pixels, which leaves small
            // bumps where two lines meet. It does not round a transform.
            const place = {
              left: 0,
              top: 0,
              transform: [
                { translateX: Number(look.left) },
                { translateY: Number(look.top) },
                { rotate: `${angle}rad` },
              ],
            }

            return (
              <View key={`${corners.join(' ')} ${key}`} style={[look, place]} />
            )
          })
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  turned: {
    transform: [{ scaleX: -1 }],
  },
})
