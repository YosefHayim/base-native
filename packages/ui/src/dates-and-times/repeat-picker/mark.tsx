import { useEffect } from 'react'
import { Animated, type StyleProp, type ViewStyle } from 'react-native'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { glideEase } from '../../hooks/use-glide'
import { useTimeScale } from '../../hooks/use-reduced-motion'

interface RepeatMarkProps {
  isOn: boolean
  // Milliseconds. Each week starts a little after the one above it.
  wait?: number
  style: StyleProp<ViewStyle>
}

// The fill of a chosen weekday and of every day that repeats. It grows out of
// its middle and shrinks back into it.
export function RepeatMark({ isOn, wait = 0, style }: RepeatMarkProps) {
  const timeScale = useTimeScale()
  const size = useAnimatedValue(Number(isOn))

  useEffect(
    function growOrShrink() {
      const moving = Animated.timing(size, {
        toValue: Number(isOn),
        delay: wait * timeScale,
        duration: GROW_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      })

      moving.start()

      return function stopMoving() {
        moving.stop()
      }
    },
    [isOn, size, timeScale, wait],
  )

  const scale = size.interpolate({
    inputRange: [0, 1],
    outputRange: [SMALLEST_SCALE, 1],
  })

  return (
    <Animated.View style={[style, { opacity: size, transform: [{ scale }] }]} />
  )
}

const GROW_MILLISECONDS = 180
const SMALLEST_SCALE = 0.4
