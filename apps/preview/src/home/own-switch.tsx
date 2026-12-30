import { useEffect } from 'react'
import { Animated, Pressable, StyleSheet } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { canUseNativeDriver } from 'touchmade/native-driver'
import { useAnimatedValue } from 'touchmade/use-animated-value'
import { useTimeScale } from 'touchmade/use-reduced-motion'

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
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const onProgress = useAnimatedValue(Number(isOn))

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
      style={[styles.track, { width: trackWidth }]}
      onPress={function toggle() {
        onCheckedChange(isOn == false)
      }}
    >
      <Animated.View style={[styles.onTrack, { opacity: onProgress }]} />
      <Animated.View
        style={[styles.thumb, { transform: [{ translateX: thumbSlide }] }]}
      />
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    track: {
      height: TRACK_HEIGHT,
      justifyContent: 'center',
      overflow: 'hidden',
      paddingHorizontal: TRACK_INSET,
      borderRadius: TRACK_HEIGHT,
      backgroundColor: design.emptyControl,
    },
    onTrack: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.chosenControl,
    },
    thumb: {
      width: THUMB_SIDE,
      height: THUMB_SIDE,
      borderRadius: THUMB_SIDE,
      backgroundColor: design.background,
    },
  })

  return styles
}

prepareStyles(createStyles)
