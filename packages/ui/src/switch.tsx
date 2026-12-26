import { useEffect, useState } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export type SwitchSize = 'md' | 'sm'

interface SwitchProps {
  checked: boolean
  onCheckedChange: (nextIsOn: boolean) => void
  disabled?: boolean
  size?: SwitchSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Switch({
  checked: isOn,
  onCheckedChange,
  disabled: isDisabled = false,
  size = 'md',
  style,
  entrance = 'rise',
}: SwitchProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const isMotionReduced = useReducedMotion()
  const [onProgress] = useState(function createOnProgress() {
    return new Animated.Value(readOnProgress(isOn))
  })

  const chosenSize = pickSwitchSize(size, looks, theme)

  const thumbSlide = onProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, chosenSize.thumbTravel],
  })

  function handlePress() {
    if (isDisabled) {
      return
    }

    onCheckedChange(isOn == false)
  }

  function pickTrackLook() {
    if (isDisabled) {
      return [looks.track, chosenSize.track, looks.disabled]
    }

    return [looks.track, chosenSize.track]
  }

  useEffect(
    function slideThumb() {
      const slide = Animated.timing(onProgress, {
        toValue: readOnProgress(isOn),
        duration: pickMotionMilliseconds(isMotionReduced, SLIDE_MILLISECONDS),
        useNativeDriver: true,
      })

      slide.start()
    },
    [isMotionReduced, isOn, onProgress],
  )

  return (
    <Entrance preset={entrance} style={[chosenSize.track, style]}>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: isOn, disabled: isDisabled }}
        aria-checked={isOn}
        disabled={isDisabled}
        hitSlop={TOUCH_MARGIN}
        onPress={handlePress}
        style={pickTrackLook()}
      >
        <Animated.View style={[looks.trackOn, { opacity: onProgress }]} />

        <Animated.View
          style={[
            looks.thumb,
            chosenSize.thumb,
            { transform: [{ translateX: thumbSlide }] },
          ]}
        />
      </Pressable>
    </Entrance>
  )
}

function readOnProgress(isOn: boolean) {
  if (isOn) {
    return 1
  }

  return 0
}

const SLIDE_MILLISECONDS = 180
const TOUCH_MARGIN = 12

const TRACK_WIDTH = 36
const TRACK_HEIGHT = 20
const THUMB_SIDE = 16

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    track: {
      justifyContent: 'center',
      overflow: 'hidden',
      paddingHorizontal: theme.switchInset,
      backgroundColor: theme.switchTrack,
    },
    trackMedium: {
      width: TRACK_WIDTH,
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT,
    },
    trackSmall: {
      width: theme.switchWidthSmall,
      height: theme.switchHeightSmall,
      borderRadius: theme.switchHeightSmall,
    },
    trackOn: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: theme.primary,
    },
    thumb: {
      backgroundColor: theme.background,
    },
    thumbMedium: {
      width: THUMB_SIDE,
      height: THUMB_SIDE,
      borderRadius: THUMB_SIDE,
    },
    thumbSmall: {
      width: theme.switchThumbSmall,
      height: theme.switchThumbSmall,
      borderRadius: theme.switchThumbSmall,
    },
    disabled: {
      opacity: theme.disabledOpacity,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickSwitchSize(size: SwitchSize, looks: Looks, theme: Theme) {
  switch (size) {
    case 'sm':
      return {
        track: looks.trackSmall,
        thumb: looks.thumbSmall,
        thumbTravel:
          theme.switchWidthSmall -
          theme.switchThumbSmall -
          theme.switchInset * 2,
      }

    case 'md':
      return {
        track: looks.trackMedium,
        thumb: looks.thumbMedium,
        thumbTravel: TRACK_WIDTH - THUMB_SIDE - theme.switchInset * 2,
      }
  }
}

prepareLooks(describeLooks)
