import { type ReactNode, useEffect, useState } from 'react'
import { Animated, type StyleProp, type ViewStyle } from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'

interface CheckboxFillProps {
  isShown: boolean
  style: StyleProp<ViewStyle>
  children: ReactNode
}

const FILLING_MILLISECONDS = 80
const EMPTYING_MILLISECONDS = 100

// The filled box fades in and out on top of the empty one. An empty box draws
// nothing of it.
export function CheckboxFill({ isShown, style, children }: CheckboxFillProps) {
  const timeScale = useTimeScale()
  const strength = useAnimatedValue(Number(isShown))
  const [isPresent, setIsPresent] = useState(isShown)

  if (isShown && isPresent == false) {
    setIsPresent(true)
  }

  useEffect(
    function fadeFill() {
      let milliseconds = EMPTYING_MILLISECONDS

      if (isShown) {
        milliseconds = FILLING_MILLISECONDS
      }

      const fading = Animated.timing(strength, {
        toValue: Number(isShown),
        duration: milliseconds * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      fading.start(function removeWhenGone({ finished }) {
        if (finished && isShown == false) {
          setIsPresent(false)
        }
      })

      return function stopFading() {
        fading.stop()
      }
    },
    [isShown, strength, timeScale],
  )

  if (isPresent == false) {
    return null
  }

  return (
    <Animated.View style={[style, { opacity: strength }]}>
      {children}
    </Animated.View>
  )
}
