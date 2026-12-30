import { useEffect } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import {
  RING_GROWTH,
  RING_MILLISECONDS,
  RING_NUMBERS,
  RING_OPACITY,
} from './call-rings-plan'

export interface CallRingsProps {
  // How wide the picture is that the rings come from.
  side: number
  color: string
  style?: StyleProp<ViewStyle>
}

// Rings that leave the picture while a phone rings, like sound. The browser has
// its own file, where they move without React.
export function CallRings(props: CallRingsProps) {
  return RING_NUMBERS.map(function showRing(ringNumber) {
    return <CallRing key={ringNumber} ringNumber={ringNumber} {...props} />
  })
}

interface CallRingProps extends CallRingsProps {
  ringNumber: number
}

function CallRing({ ringNumber, side, color, style }: CallRingProps) {
  const isMotionReduced = useReducedMotion()
  const progress = useAnimatedValue(0)

  useEffect(
    function keepRinging() {
      if (isMotionReduced) {
        return undefined
      }

      const ringing = Animated.loop(
        Animated.timing(progress, {
          toValue: 1,
          duration: RING_MILLISECONDS,
          easing: Easing.out(Easing.quad),
          useNativeDriver: canUseNativeDriver(),
        }),
      )

      const waiting = setTimeout(
        function startRing() {
          ringing.start()
        },
        (ringNumber * RING_MILLISECONDS) / RING_NUMBERS.length,
      )

      return function stopRinging() {
        clearTimeout(waiting)
        ringing.stop()
        progress.setValue(0)
      }
    },
    [isMotionReduced, progress, ringNumber],
  )

  const opacity = progress.interpolate({
    inputRange: [0, 0.01, 1],
    outputRange: [0, RING_OPACITY, 0],
  })
  const scale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, RING_GROWTH],
  })

  return (
    <Animated.View
      aria-hidden={true}
      style={[
        styles.ring,
        { width: side, height: side, borderRadius: side / 2 },
        { backgroundColor: color, opacity, transform: [{ scale }] },
        style,
      ]}
    />
  )
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    pointerEvents: 'none',
  },
})
