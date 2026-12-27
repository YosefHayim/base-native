import { useEffect, useState } from 'react'
import { Animated, StyleSheet } from 'react-native'

import { canUseNativeDriver } from './native-driver'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'
import { useRightToLeft } from './use-right-to-left'

interface ScreenSwitchSignProps {
  isOn: boolean
}

// Only the picture of a switch, in the size of a thumb. The row around it is
// what a person presses and what a screen reader names.
export function ScreenSwitchSign({ isOn }: ScreenSwitchSignProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useRightToLeft()
  const [onProgress] = useState(function createOnProgress() {
    return new Animated.Value(Number(isOn))
  })

  useEffect(
    function slideThumb() {
      const slide = Animated.timing(onProgress, {
        toValue: Number(isOn),
        duration: pickMotionMilliseconds(isMotionReduced, SLIDE_MILLISECONDS),
        useNativeDriver: canUseNativeDriver(),
      })

      slide.start()
    },
    [isMotionReduced, isOn, onProgress],
  )

  let travel = TRACK_WIDTH - THUMB_SIDE - TRACK_INSET * 2

  if (isRightToLeft) {
    travel = -travel
  }

  const thumbSlide = onProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, travel],
  })

  return (
    <Animated.View style={looks.track}>
      <Animated.View style={[looks.trackOn, { opacity: onProgress }]} />
      <Animated.View
        style={[looks.thumb, { transform: [{ translateX: thumbSlide }] }]}
      />
    </Animated.View>
  )
}

const SLIDE_MILLISECONDS = 180
const TRACK_WIDTH = 48
const TRACK_HEIGHT = 28
const TRACK_INSET = 3
const THUMB_SIDE = TRACK_HEIGHT - TRACK_INSET * 2

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    track: {
      width: TRACK_WIDTH,
      height: TRACK_HEIGHT,
      alignItems: 'flex-start',
      justifyContent: 'center',
      overflow: 'hidden',
      paddingHorizontal: TRACK_INSET,
      borderRadius: TRACK_HEIGHT / 2,
      backgroundColor: theme.switchTrack,
    },
    trackOn: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.primary,
    },
    thumb: {
      width: THUMB_SIDE,
      height: THUMB_SIDE,
      borderRadius: THUMB_SIDE / 2,
      backgroundColor: theme.background,
    },
  })

  return looks
}

prepareLooks(describeLooks)
