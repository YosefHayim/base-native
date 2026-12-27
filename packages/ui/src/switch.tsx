import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { MarkerPlate, useIsRightToLeft, useMarkerPose } from './moving-marker'
import {
  readFrameCenter,
  readHeldGoal,
  readRestingGoal,
} from './moving-marker-shape'
import { readSwitchPlaces, readSwitchShare } from './switch-places'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useMarkerDrag } from './use-marker-drag'

export type SwitchSize = 'md' | 'sm'

interface SwitchProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  checked: boolean
  onCheckedChange: (nextIsOn: boolean) => void
  disabled?: boolean
  size?: SwitchSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Switch({
  label,
  checked: isOn,
  onCheckedChange,
  disabled: isDisabled = false,
  size = 'md',
  style,
  entrance = 'rise',
}: SwitchProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const isRightToLeft = useIsRightToLeft()
  const [isPressed, setIsPressed] = useState(false)

  const { track, trackWidth, thumbSide } = pickSwitchSize(size, looks, theme)
  const places = readSwitchPlaces({
    trackWidth,
    thumbSide,
    inset: theme.switchInset,
    isRightToLeft,
  })

  const { heldCenter, hasJustDropped, touches } = useMarkerDrag({
    readStartCenter: readThumbCenter,
    onDrop: dropThumb,
  })
  const pose = useMarkerPose(pickGoal())
  const center = (pose.left.at + pose.right.at) / 2
  const onShare = readSwitchShare(places, center)

  function pickPlace() {
    if (isOn) {
      return places.on
    }

    return places.off
  }

  function pickGoal() {
    if (heldCenter == null) {
      return readRestingGoal(pickPlace(), isPressed)
    }

    return readHeldGoal({
      center: heldCenter,
      frames: [places.off, places.on],
    })
  }

  function readThumbCenter() {
    if (isDisabled) {
      return null
    }

    return readFrameCenter(pickPlace())
  }

  function dropThumb(droppedCenter: number) {
    const isDroppedOn = readSwitchShare(places, droppedCenter) > 0.5

    if (isDroppedOn != isOn) {
      onCheckedChange(isDroppedOn)
    }
  }

  function handlePress() {
    if (isDisabled || hasJustDropped()) {
      return
    }

    onCheckedChange(isOn == false)
  }

  function liftThumb() {
    setIsPressed(true)
  }

  function lowerThumb() {
    setIsPressed(false)
  }

  return (
    <Entrance preset={entrance} style={[track, style]}>
      <View {...touches}>
        <Pressable
          accessibilityLabel={label}
          accessibilityRole="switch"
          accessibilityState={{ checked: isOn, disabled: isDisabled }}
          aria-checked={isOn}
          disabled={isDisabled}
          hitSlop={TOUCH_MARGIN}
          onPress={handlePress}
          onPressIn={liftThumb}
          onPressOut={lowerThumb}
          style={[looks.track, track, isDisabled && looks.disabled]}
        >
          <View style={[looks.trackOn, { opacity: onShare }]} />

          <MarkerPlate
            pose={pose}
            radius={thumbSide}
            raised={false}
            style={looks.thumb}
            thickness={thumbSide}
          />
        </Pressable>
      </View>
    </Entrance>
  )
}

const TOUCH_MARGIN = 12

const TRACK_WIDTH = 36
const TRACK_HEIGHT = 20
const THUMB_SIDE = 16

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    track: {
      overflow: 'hidden',
      backgroundColor: theme.switchTrack,
      touchAction: 'pan-y',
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
        trackWidth: theme.switchWidthSmall,
        thumbSide: theme.switchThumbSmall,
      }

    case 'md':
      return {
        track: looks.trackMedium,
        trackWidth: TRACK_WIDTH,
        thumbSide: THUMB_SIDE,
      }
  }
}

prepareLooks(describeLooks)
