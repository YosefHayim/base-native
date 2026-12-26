import { canUseNativeDriver } from 'base-native/native-driver'
import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
import {
  pickMotionMilliseconds,
  useReducedMotion,
} from 'base-native/use-reduced-motion'
import { useEffect, useState } from 'react'
import { Animated, Pressable, StyleSheet } from 'react-native'

const SLIDE_MILLISECONDS = 180
const TOUCH_MARGIN = 12
const TRACK_HEIGHT = 20
const THUMB_SIDE = 16
const TRACK_INSET = 2

interface OwnSwitchProps {
  checked: boolean
  label: string
  trackWidth: number
  onCheckedChange: (isOn: boolean) => void
}

// The kit's switch after its owner changed TRACK_WIDTH in the copied file.
export function OwnSwitch({
  checked: isOn,
  label,
  trackWidth,
  onCheckedChange,
}: OwnSwitchProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [onProgress] = useState(function createOnProgress() {
    return new Animated.Value(Number(isOn))
  })

  const thumbTravel = trackWidth - THUMB_SIDE - TRACK_INSET * 2

  useEffect(
    function slideThumb() {
      Animated.timing(onProgress, {
        toValue: Number(isOn),
        duration: pickMotionMilliseconds(isMotionReduced, SLIDE_MILLISECONDS),
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isMotionReduced, isOn, onProgress],
  )

  const thumbSlide = onProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, thumbTravel],
  })

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="switch"
      aria-checked={isOn}
      hitSlop={TOUCH_MARGIN}
      style={[looks.track, { width: trackWidth }]}
      onPress={function toggle() {
        onCheckedChange(isOn == false)
      }}
    >
      <Animated.View style={[looks.onTrack, { opacity: onProgress }]} />
      <Animated.View
        style={[looks.thumb, { transform: [{ translateX: thumbSlide }] }]}
      />
    </Pressable>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    track: {
      height: TRACK_HEIGHT,
      justifyContent: 'center',
      overflow: 'hidden',
      paddingHorizontal: TRACK_INSET,
      borderRadius: TRACK_HEIGHT,
      backgroundColor: theme.switchTrack,
    },
    onTrack: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.primary,
    },
    thumb: {
      width: THUMB_SIDE,
      height: THUMB_SIDE,
      borderRadius: THUMB_SIDE,
      backgroundColor: theme.background,
    },
  })

  return looks
}

prepareLooks(describeLooks)
