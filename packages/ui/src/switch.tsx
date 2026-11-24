import { useEffect, useState } from 'react'
import { Animated, Pressable, StyleSheet } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type SwitchSize = 'medium' | 'small'

interface SwitchProps {
  isOn: boolean
  onToggle: (nextIsOn: boolean) => void
  isDisabled?: boolean
  size?: SwitchSize
  entrance?: EntrancePreset
}

const looks = StyleSheet.create({
  track: {
    justifyContent: 'center',
    paddingHorizontal: theme.switchInset,
  },
  trackMedium: {
    width: theme.switchWidth,
    height: theme.switchHeight,
    borderRadius: theme.switchHeight,
  },
  trackSmall: {
    width: theme.switchWidthSmall,
    height: theme.switchHeightSmall,
    borderRadius: theme.switchHeightSmall,
  },
  trackOn: {
    backgroundColor: theme.primary,
  },
  trackOff: {
    backgroundColor: theme.input,
  },
  thumb: {
    backgroundColor: theme.background,
  },
  thumbMedium: {
    width: theme.switchThumb,
    height: theme.switchThumb,
    borderRadius: theme.switchThumb,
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

function readThumbTravel(size: SwitchSize) {
  const isSmall = size == 'small'

  if (isSmall) {
    return (
      theme.switchWidthSmall - theme.switchThumbSmall - theme.switchInset * 2
    )
  }

  return theme.switchWidth - theme.switchThumb - theme.switchInset * 2
}

function readThumbOffset(isOn: boolean, size: SwitchSize) {
  const isThumbAtEnd = isOn

  if (isThumbAtEnd) {
    return readThumbTravel(size)
  }

  return 0
}

export function Switch({
  isOn,
  onToggle,
  isDisabled = false,
  size = 'medium',
  entrance = 'rise',
}: SwitchProps) {
  function createSlide() {
    return new Animated.Value(readThumbOffset(isOn, size))
  }

  const [slide] = useState(createSlide)

  useEffect(
    function slideThumb() {
      const switchSlideMilliseconds = 150
      const thumbOffset = readThumbOffset(isOn, size)

      Animated.timing(slide, {
        toValue: thumbOffset,
        duration: switchSlideMilliseconds,
        useNativeDriver: true,
      }).start()
    },
    [isOn, size, slide],
  )

  function handlePress() {
    const isToggleBlocked = isDisabled

    if (isToggleBlocked) {
      return
    }

    const nextIsOn = isOn == false

    onToggle(nextIsOn)
  }

  function pickTrackSize() {
    const isSmall = size == 'small'

    if (isSmall) {
      return looks.trackSmall
    }

    return looks.trackMedium
  }

  function pickThumbSize() {
    const isSmall = size == 'small'

    if (isSmall) {
      return looks.thumbSmall
    }

    return looks.thumbMedium
  }

  function pickTrackColor() {
    const isTrackOn = isOn

    if (isTrackOn) {
      return looks.trackOn
    }

    return looks.trackOff
  }

  function pickSwitchLook() {
    const trackSize = pickTrackSize()
    const trackColor = pickTrackColor()
    const isToggleBlocked = isDisabled

    if (isToggleBlocked) {
      return [looks.track, trackSize, trackColor, looks.disabled]
    }

    return [looks.track, trackSize, trackColor]
  }

  const chosenSwitchLook = pickSwitchLook()
  const thumbSize = pickThumbSize()
  const trackSize = pickTrackSize()

  return (
    <Entrance preset={entrance} style={trackSize}>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: isOn, disabled: isDisabled }}
        aria-checked={isOn}
        disabled={isDisabled}
        onPress={handlePress}
        style={chosenSwitchLook}
      >
        <Animated.View
          style={[
            looks.thumb,
            thumbSize,
            { transform: [{ translateX: slide }] },
          ]}
        />
      </Pressable>
    </Entrance>
  )
}
