import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const SPINNER_SMALL_SIZE = 12
const SPINNER_DEFAULT_SIZE = 16
const SPINNER_LARGE_SIZE = 24
const SPINNER_EXTRA_LARGE_SIZE = 32
const SPIN_START = 0
const SPIN_END = 1
const spinnerStroke = 2

// Wider than the box, so the arc stays a circle at every size.
const roundRadius = 999

const looks = StyleSheet.create({
  arc: {
    borderRadius: roundRadius,
    borderWidth: spinnerStroke,
    borderColor: theme.foreground,
    borderTopColor: theme.transparent,
  },
  sizeSmall: {
    width: SPINNER_SMALL_SIZE,
    height: SPINNER_SMALL_SIZE,
  },
  sizeDefault: {
    width: SPINNER_DEFAULT_SIZE,
    height: SPINNER_DEFAULT_SIZE,
  },
  sizeLarge: {
    width: SPINNER_LARGE_SIZE,
    height: SPINNER_LARGE_SIZE,
  },
  sizeExtraLarge: {
    width: SPINNER_EXTRA_LARGE_SIZE,
    height: SPINNER_EXTRA_LARGE_SIZE,
  },
})

export type SpinnerSize = 'sm' | 'default' | 'lg' | 'xl'

export function pickSpinnerBox(size: SpinnerSize): ViewStyle {
  switch (size) {
    case 'sm':
      return looks.sizeSmall

    case 'default':
      return looks.sizeDefault

    case 'lg':
      return looks.sizeLarge

    case 'xl':
      return looks.sizeExtraLarge
  }
}

interface SpinnerProps {
  size?: SpinnerSize
  style?: StyleProp<ViewStyle>
}

export function Spinner({ size = 'default', style }: SpinnerProps) {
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
  const chosenSize = pickSpinnerBox(size)

  return (
    <Animated.View
      accessibilityLabel="Loading"
      accessible={true}
      role="status"
      style={[looks.arc, style, chosenSize, spinLook]}
    />
  )
}
