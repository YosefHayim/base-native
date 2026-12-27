import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { canUseNativeDriver } from 'base-native/native-driver'
import { useTimeScale } from 'base-native/use-reduced-motion'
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
  const timeScale = useTimeScale()
  const [onProgress] = useState(function createOnProgress() {
    return new Animated.Value(Number(isOn))
  })

  const thumbTravel = trackWidth - THUMB_SIDE - TRACK_INSET * 2

  useEffect(
    function slideThumb() {
      Animated.timing(onProgress, {
        toValue: Number(isOn),
        duration: SLIDE_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isOn, onProgress, timeScale],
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    track: {
      height: TRACK_HEIGHT,
      justifyContent: 'center',
      overflow: 'hidden',
      paddingHorizontal: TRACK_INSET,
      borderRadius: TRACK_HEIGHT,
      backgroundColor: design.switchTrack,
    },
    onTrack: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.primary,
    },
    thumb: {
      width: THUMB_SIDE,
      height: THUMB_SIDE,
      borderRadius: THUMB_SIDE,
      backgroundColor: design.background,
    },
  })

  return looks
}

prepareLooks(describeLooks)
