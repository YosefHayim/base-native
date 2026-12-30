import { useEffect } from 'react'
import { Animated } from 'react-native'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { readPlateLook } from './moving-plate'
import type { PressMovementProps } from './press-movement'

// The button gets wider and flatter while it is held, and wobbles back.
export function Jelly({ children, ...press }: PressMovementProps) {
  const { isPressed } = press
  const squash = useAnimatedValue(0)

  useEffect(
    function followThePress() {
      let goal = 0

      if (isPressed) {
        goal = 1
      }

      const wobble = Animated.spring(squash, {
        toValue: goal,
        stiffness: 420,
        damping: 9,
        mass: 0.7,
        useNativeDriver: canUseNativeDriver(),
      })

      wobble.start()

      return function stopWobble() {
        wobble.stop()
      }
    },
    [isPressed, squash],
  )

  const scaleX = squash.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.07],
  })
  const scaleY = squash.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.88],
  })

  return (
    <Animated.View
      style={[readPlateLook(press), { transform: [{ scaleX }, { scaleY }] }]}
    >
      {children}
    </Animated.View>
  )
}
