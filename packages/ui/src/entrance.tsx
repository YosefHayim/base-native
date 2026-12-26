import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Platform,
  type StyleProp,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'

import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export type EntrancePreset = 'none' | 'fade' | 'rise'

interface EntranceStart {
  opacity: number
  slide: number
}

interface EntranceProps {
  children: ReactNode
  pointerEvents?: ViewProps['pointerEvents']
  preset?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

export function Entrance({
  children,
  pointerEvents,
  preset = 'rise',
  style,
}: EntranceProps) {
  const isMotionReduced = useReducedMotion()
  const start = pickEntranceStart(preset)
  const [opacity] = useState(function createOpacity() {
    return new Animated.Value(start.opacity)
  })
  const [slide] = useState(function createSlide() {
    return new Animated.Value(start.slide)
  })

  useEffect(
    function playEntrance() {
      const isStill = preset == 'none'

      if (isStill) {
        return
      }

      const isNativeDriver = canUseNativeDriver()

      const fade = Animated.timing(opacity, {
        toValue: 1,
        duration: ENTRANCE_MILLISECONDS,
        useNativeDriver: isNativeDriver,
      })

      const rise = Animated.timing(slide, {
        toValue: 0,
        duration: pickMotionMilliseconds(
          isMotionReduced,
          ENTRANCE_MILLISECONDS,
        ),
        useNativeDriver: isNativeDriver,
      })

      const motion = Animated.parallel([fade, rise])

      motion.start()
    },
    [isMotionReduced, opacity, preset, slide],
  )

  const isStill = preset == 'none'

  if (isStill) {
    return (
      <View pointerEvents={pointerEvents} style={style}>
        {children}
      </View>
    )
  }

  const motionStyle = {
    opacity,
    transform: [{ translateY: slide }],
  }

  return (
    <Animated.View pointerEvents={pointerEvents} style={[motionStyle, style]}>
      {children}
    </Animated.View>
  )
}

export function pickEntranceStart(preset: EntrancePreset): EntranceStart {
  switch (preset) {
    case 'none':
      return { opacity: 1, slide: 0 }

    case 'fade':
      return { opacity: 0, slide: 0 }

    case 'rise':
      return { opacity: 0, slide: RISE_DISTANCE }
  }
}

function canUseNativeDriver(): boolean {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return false
  }

  return true
}

const ENTRANCE_MILLISECONDS = 200
const RISE_DISTANCE = 8
