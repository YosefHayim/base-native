import { type ReactNode, useEffect, useState } from 'react'
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useReducedMotion } from '../../hooks/use-reduced-motion'

export interface SlideProps {
  children: ReactNode
  // From the left and from the top, in points.
  across: number
  down: number
  milliseconds: number
  style?: StyleProp<ViewStyle>
}

// Moves at an even speed to its new place, from wherever it is now. The phone
// does it outside JavaScript, so a busy app does not make the line stutter.
export function LiveChartSlide({
  children,
  across,
  down,
  milliseconds,
  style,
}: SlideProps) {
  const [place] = useState(function createPlace() {
    return {
      across: new Animated.Value(across),
      down: new Animated.Value(down),
    }
  })

  const isMotionReduced = useReducedMotion()

  useEffect(
    function slideOn() {
      if (isMotionReduced) {
        place.across.setValue(across)
        place.down.setValue(down)
        return
      }

      const timing = {
        duration: milliseconds,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      }

      Animated.parallel([
        Animated.timing(place.across, { ...timing, toValue: across }),
        Animated.timing(place.down, { ...timing, toValue: down }),
      ]).start()
    },
    [across, down, isMotionReduced, milliseconds, place],
  )

  const movement = {
    transform: [{ translateX: place.across }, { translateY: place.down }],
  }

  return <Animated.View style={[style, movement]}>{children}</Animated.View>
}
