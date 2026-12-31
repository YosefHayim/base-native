// How a switch works. How it looks is in switch.tsx.
import { useState } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign, useVibration } from '../../design/design-provider'
import { writeLabelId } from '../../design/spoken-name'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useSpokenLabel } from '../../fields/field/words'
import { useMarkerDrag } from '../../hooks/use-marker-drag'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useSelectionMotion } from '../../hooks/use-selection-motion'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import {
  MarkerLane,
  MarkerPlate,
  useMarkerPose,
} from '../../motion/moving-marker'
import {
  type MarkerGoal,
  readFrameCenter,
  readHeldGoal,
  readRestingGoal,
} from '../../motion/moving-marker-shape'
import { ONLY_SHOWN } from '../only-shown'
import { readSwitchPlaces, readSwitchShare, type SwitchPlaces } from './places'
import { useThumbSlide } from './slide'

export type SwitchSize = 'md' | 'sm'

export interface SwitchProps {
  // What a screen reader says. In a Field, its label is said by itself.
  label?: string
  // Only for a Label outside a Field, which has the same htmlFor.
  id?: string
  checked: boolean
  // Without it the switch only shows its state, and a press goes to the row
  // around it.
  onCheckedChange?: (nextIsOn: boolean) => void
  disabled?: boolean
  size?: SwitchSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SwitchTrackProps extends Omit<SwitchProps, 'size'> {
  trackWidth: number
  thumbSide: number
  sizeStyle: StyleProp<ViewStyle>
  trackStyle: StyleProp<ViewStyle>
  trackOnStyle: StyleProp<ViewStyle>
  thumbStyle: StyleProp<ViewStyle>
}

interface LiquidThumbProps {
  goal: MarkerGoal
  places: SwitchPlaces
  thumbSide: number
  trackOnStyle: StyleProp<ViewStyle>
  thumbStyle: StyleProp<ViewStyle>
}

interface ClassicThumbProps {
  isOn: boolean
  places: SwitchPlaces
  thumbSide: number
  trackOnStyle: StyleProp<ViewStyle>
  thumbStyle: StyleProp<ViewStyle>
}

const TOUCH_MARGIN = 12

// Presses, drags and moves the thumb.
export function SwitchTrack({
  label,
  id,
  checked: isOn,
  onCheckedChange,
  disabled: isDisabled = false,
  style,
  entrance,
  trackWidth,
  thumbSide,
  sizeStyle,
  trackStyle,
  trackOnStyle,
  thumbStyle,
}: SwitchTrackProps) {
  const design = useDesign()
  const vibrate = useVibration()
  const spokenLabel = useSpokenLabel(label)
  const isRightToLeft = useRightToLeft()
  const isLiquid = useSelectionMotion() == 'liquid'
  const isOnlyShown = onCheckedChange == null
  const [isPressed, setIsPressed] = useState(false)

  const places = readSwitchPlaces({
    trackWidth,
    thumbSide,
    inset: design.switchInset,
    isRightToLeft,
  })

  const { heldCenter, hasJustDropped, touches } = useMarkerDrag({
    readStartCenter: readThumbCenter,
    onDrop: dropThumb,
  })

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
      vibrate('tick')
      onCheckedChange?.(isDroppedOn)
    }
  }

  function handlePress() {
    if (isDisabled || onCheckedChange == null || hasJustDropped()) {
      return
    }

    vibrate('tick')
    onCheckedChange(isOn == false)
  }

  function liftThumb() {
    setIsPressed(true)
  }

  function lowerThumb() {
    setIsPressed(false)
  }

  return (
    <Entrance preset={entrance} style={[sizeStyle, style]}>
      <View {...(isLiquid && isOnlyShown == false && touches)}>
        <Pressable
          accessibilityLabel={spokenLabel}
          accessibilityRole="switch"
          aria-disabled={isDisabled}
          aria-checked={isOn}
          aria-labelledby={writeLabelId(id)}
          disabled={isDisabled}
          hitSlop={TOUCH_MARGIN}
          nativeID={id}
          onPress={handlePress}
          onPressIn={liftThumb}
          onPressOut={lowerThumb}
          style={[trackStyle, isLiquid && scrollsUpAndDown]}
          {...(isOnlyShown && ONLY_SHOWN)}
        >
          {isLiquid && (
            <LiquidThumb
              goal={pickGoal()}
              places={places}
              thumbSide={thumbSide}
              trackOnStyle={trackOnStyle}
              thumbStyle={thumbStyle}
            />
          )}

          {isLiquid == false && (
            <ClassicThumb
              isOn={isOn}
              places={places}
              thumbSide={thumbSide}
              trackOnStyle={trackOnStyle}
              thumbStyle={thumbStyle}
            />
          )}
        </Pressable>
      </View>
    </Entrance>
  )
}

function LiquidThumb({
  goal,
  places,
  thumbSide,
  trackOnStyle,
  thumbStyle,
}: LiquidThumbProps) {
  const pose = useMarkerPose(goal)
  const center = (pose.left.at + pose.right.at) / 2

  return (
    <>
      <View
        style={[trackOnStyle, { opacity: readSwitchShare(places, center) }]}
      />

      <MarkerPlate
        pose={pose}
        radius={thumbSide}
        raised={false}
        style={thumbStyle}
        thickness={thumbSide}
      />
    </>
  )
}

function ClassicThumb({
  isOn,
  places,
  thumbSide,
  trackOnStyle,
  thumbStyle,
}: ClassicThumbProps) {
  const { onShare, left } = useThumbSlide(isOn, places)
  const thumbShape = {
    width: thumbSide,
    height: thumbSide,
    borderRadius: thumbSide,
  }

  return (
    <>
      <Animated.View style={[trackOnStyle, { opacity: onShare }]} />

      <MarkerLane>
        <Animated.View
          style={[
            thumbStyle,
            thumbShape,
            { transform: [{ translateX: left }] },
          ]}
        />
      </MarkerLane>
    </>
  )
}
