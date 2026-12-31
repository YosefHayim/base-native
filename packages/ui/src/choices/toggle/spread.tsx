import { useEffect } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { LIQUID_FEEL } from '../../motion/liquid-body'

export interface SpreadPlace {
  // From the side where reading starts, and from the top.
  start: number
  top: number
  // As wide as the toggle, so that the color reaches every corner.
  width: number
  height: number
}

interface ToggleSpreadProps {
  isOn: boolean
  color: string
  // Null when nobody touched it yet. The color then has no place to come from.
  place: SpreadPlace | null
}

// The color spreads from the point that was touched, and runs back to it. One
// round plate that grows, which a phone moves without JavaScript.
export function ToggleSpread({ isOn, color, place }: ToggleSpreadProps) {
  const timeScale = useTimeScale()
  const spread = useAnimatedValue(Number(isOn))

  useEffect(
    function spreadOrRunBack() {
      let feel: { stiffness: number; damping: number } = LIQUID_FEEL.leading

      if (isOn) {
        feel = LIQUID_FEEL.following
      }

      // A calm app is slower: twice the time is a quarter of the stiffness.
      const stiffness = feel.stiffness / Math.max(timeScale, 0.01) ** 2
      const moving = Animated.spring(spread, {
        toValue: Number(isOn),
        stiffness,
        damping: 2 * feel.damping * Math.sqrt(stiffness),
        mass: 1,
        useNativeDriver: canUseNativeDriver(),
      })

      moving.start()

      return function stopMoving() {
        moving.stop()
      }
    },
    [isOn, spread, timeScale],
  )

  if (place == null) {
    return (
      <Animated.View
        style={[styles.whole, { backgroundColor: color, opacity: spread }]}
      />
    )
  }

  const radius = readFarthestCorner(place)

  // The spring swings past nothing, and less than nothing would show again.
  const scale = spread.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
    extrapolateLeft: 'clamp',
  })

  return (
    <View style={[styles.point, { start: place.start, top: place.top }]}>
      <Animated.View
        style={{
          width: radius * 2,
          height: radius * 2,
          marginStart: -radius,
          marginTop: -radius,
          borderRadius: radius,
          backgroundColor: color,
          transform: [{ scale }],
        }}
      />
    </View>
  )
}

// A round color that reaches the farthest corner covers all of them.
export function readFarthestCorner(place: SpreadPlace): number {
  const across = Math.max(place.start, place.width - place.start)
  const down = Math.max(place.top, place.height - place.top)

  return Math.hypot(across, down)
}

const styles = StyleSheet.create({
  whole: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  point: {
    position: 'absolute',
    width: 0,
    height: 0,
  },
})
