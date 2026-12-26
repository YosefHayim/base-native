import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useReducedMotion } from './use-reduced-motion'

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
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()

  function createOpacity() {
    return new Animated.Value(PULSE_FULL_OPACITY)
  }

  const [opacity] = useState(createOpacity)

  useEffect(
    function pulseOpacity() {
      if (isMotionReduced) {
        opacity.setValue(PULSE_FULL_OPACITY)
        return
      }

      const pulseDimOpacity = 0.5

      const dimStep = Animated.timing(opacity, {
        toValue: pulseDimOpacity,
        duration: PULSE_HALF_MILLISECONDS,
        useNativeDriver: true,
      })

      const brightenStep = Animated.timing(opacity, {
        toValue: PULSE_FULL_OPACITY,
        duration: PULSE_HALF_MILLISECONDS,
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
    [isMotionReduced, opacity],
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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    plate: {
      backgroundColor: theme.secondary,
      borderRadius: theme.radiusMedium,
    },
  })

  return looks
}

const PULSE_HALF_MILLISECONDS = 1000
const PULSE_FULL_OPACITY = 1

prepareLooks(describeLooks)
