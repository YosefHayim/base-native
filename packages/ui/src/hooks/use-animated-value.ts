import { useState } from 'react'
import { Animated } from 'react-native'

// React Native has this hook too, but its web version in Expo 58 doesn't.
// The value stays the same one for as long as the component is on the screen.
export function useAnimatedValue(firstValue: number): Animated.Value {
  const [animatedValue] = useState(function createAnimatedValue() {
    return new Animated.Value(firstValue)
  })

  return animatedValue
}
