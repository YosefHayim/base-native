import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

interface SkeletonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Skeleton({
  children,
  style,
  entrance = 'rise',
}: SkeletonProps) {
  function createOpacity() {
    return new Animated.Value(1)
  }

  const [opacity] = useState(createOpacity)

  useEffect(
    function pulseOpacity() {
      const pulseDimOpacity = 0.5

      const dimStep = Animated.timing(opacity, {
        toValue: pulseDimOpacity,
        duration: 1000,
        useNativeDriver: true,
      })

      const brightenStep = Animated.timing(opacity, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })

      const pulseSteps = Animated.sequence([dimStep, brightenStep])
      const pulse = Animated.loop(pulseSteps)

      pulse.start()

      function stopPulse() {
        pulse.stop()
      }

      return stopPulse
    },
    [opacity],
  )

  const pulseLook = { opacity }

  return (
    <Entrance preset={entrance}>
      <Animated.View style={[looks.plate, style, pulseLook]}>
        {children}
      </Animated.View>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  plate: {
    backgroundColor: theme.ring,
    borderRadius: theme.radiusMedium,
  },
})
