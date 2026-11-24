import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const SPINNER_SIZE = 16
const SPIN_START = 0
const SPIN_END = 1
const spinnerStroke = 2

// Wider than the box, so a style width still draws a circle.
const roundRadius = 999

const looks = StyleSheet.create({
  arc: {
    width: SPINNER_SIZE,
    height: SPINNER_SIZE,
    borderRadius: roundRadius,
    borderWidth: spinnerStroke,
    borderColor: theme.foreground,
    borderTopColor: theme.transparent,
  },
})

interface SpinnerProps {
  style?: StyleProp<ViewStyle>
}

export function Spinner({ style }: SpinnerProps) {
  function createSpin() {
    return new Animated.Value(SPIN_START)
  }

  const [spin] = useState(createSpin)

  useEffect(
    function turnArc() {
      const spinTurnMilliseconds = 1000

      const turn = Animated.timing(spin, {
        toValue: SPIN_END,
        duration: spinTurnMilliseconds,
        easing: Easing.linear,
        useNativeDriver: true,
      })

      const spinLoop = Animated.loop(turn)

      spinLoop.start()

      function stopSpin() {
        spinLoop.stop()
      }

      return stopSpin
    },
    [spin],
  )

  const spinStartAngle = '0deg'
  const spinEndAngle = '360deg'

  const rotation = spin.interpolate({
    inputRange: [SPIN_START, SPIN_END],
    outputRange: [spinStartAngle, spinEndAngle],
  })

  const spinLook = { transform: [{ rotate: rotation }] }

  return (
    <Animated.View
      accessibilityLabel="Loading"
      accessible={true}
      role="status"
      style={[looks.arc, style, spinLook]}
    />
  )
}
