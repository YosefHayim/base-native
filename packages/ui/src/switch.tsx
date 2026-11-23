import { useEffect, useRef } from 'react'
import { Animated, Pressable, StyleSheet } from 'react-native'

import { theme } from './theme'

const thumbTravel =
  theme.switchWidth - theme.switchThumb - theme.switchInset * 2

interface SwitchProps {
  isOn: boolean
  isDisabled: boolean
  onToggle: (nextIsOn: boolean) => void
}

function readThumbOffset(isOn: boolean) {
  const isThumbAtEnd = isOn

  if (isThumbAtEnd) {
    return thumbTravel
  }

  return 0
}

export function Switch({ isOn, isDisabled, onToggle }: SwitchProps) {
  const slide = useRef(new Animated.Value(readThumbOffset(isOn))).current

  useEffect(
    function slideThumb() {
      const switchSlideMilliseconds = 150
      const thumbOffset = readThumbOffset(isOn)

      Animated.timing(slide, {
        toValue: thumbOffset,
        duration: switchSlideMilliseconds,
        useNativeDriver: true,
      }).start()
    },
    [isOn, slide],
  )

  function handlePress() {
    const isToggleBlocked = isDisabled

    if (isToggleBlocked) {
      return
    }

    const nextIsOn = isOn == false

    onToggle(nextIsOn)
  }

  function pickTrackLook() {
    const isTrackOn = isOn

    if (isTrackOn) {
      return looks.trackOn
    }

    return looks.trackOff
  }

  const trackLook = pickTrackLook()

  function pickSwitchLook() {
    const isToggleBlocked = isDisabled

    if (isToggleBlocked) {
      return [looks.track, trackLook, looks.disabled]
    }

    return [looks.track, trackLook]
  }

  const chosenSwitchLook = pickSwitchLook()

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: isOn, disabled: isDisabled }}
      aria-checked={isOn}
      disabled={isDisabled}
      onPress={handlePress}
      style={chosenSwitchLook}
    >
      <Animated.View
        style={[looks.thumb, { transform: [{ translateX: slide }] }]}
      />
    </Pressable>
  )
}

const looks = StyleSheet.create({
  track: {
    width: theme.switchWidth,
    height: theme.switchHeight,
    borderRadius: theme.switchHeight,
    justifyContent: 'center',
    paddingHorizontal: theme.switchInset,
  },
  trackOn: {
    backgroundColor: theme.primary,
  },
  trackOff: {
    backgroundColor: theme.input,
  },
  thumb: {
    width: theme.switchThumb,
    height: theme.switchThumb,
    borderRadius: theme.switchThumb,
    backgroundColor: theme.background,
  },
  disabled: {
    opacity: theme.disabledOpacity,
  },
})
