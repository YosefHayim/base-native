import { useState } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { writeLabelId } from '../design/spoken-name'
import { scrollsUpAndDown } from '../device/web-touches'
import { useMarkerDrag } from '../hooks/use-marker-drag'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useSelectionMotion } from '../hooks/use-selection-motion'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MarkerLane, MarkerPlate, useMarkerPose } from '../motion/moving-marker'
import {
  type MarkerGoal,
  readFrameCenter,
  readHeldGoal,
  readRestingGoal,
} from '../motion/moving-marker-shape'
import {
  readSwitchPlaces,
  readSwitchShare,
  type SwitchPlaces,
} from './switch-places'
import { useThumbSlide } from './switch-slide'

export type SwitchSize = 'md' | 'sm'

interface LiquidThumbProps {
  goal: MarkerGoal
  places: SwitchPlaces
  thumbSide: number
}

interface ClassicThumbProps {
  isOn: boolean
  places: SwitchPlaces
  thumbSide: number
}

interface SwitchProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  // A Label with the same htmlFor names the switch. An iPhone needs label.
  id?: string
  checked: boolean
  onCheckedChange: (nextIsOn: boolean) => void
  disabled?: boolean
  size?: SwitchSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Switch({
  label,
  id,
  checked: isOn,
  onCheckedChange,
  disabled: isDisabled = false,
  size = 'md',
  style,
  entrance,
}: SwitchProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const isLiquid = useSelectionMotion() == 'liquid'
  const [isPressed, setIsPressed] = useState(false)

  const { track, trackWidth, thumbSide } = pickSwitchSize(size, styles, design)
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
      onCheckedChange(isDroppedOn)
    }
  }

  function handlePress() {
    if (isDisabled || hasJustDropped()) {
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
    <Entrance preset={entrance} style={[track, style]}>
      <View {...(isLiquid && touches)}>
        <Pressable
          accessibilityLabel={label}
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
          style={[
            styles.track,
            track,
            isLiquid && styles.draggable,
            isDisabled && styles.disabled,
          ]}
        >
          {isLiquid && (
            <LiquidThumb
              goal={pickGoal()}
              places={places}
              thumbSide={thumbSide}
            />
          )}

          {isLiquid == false && (
            <ClassicThumb isOn={isOn} places={places} thumbSide={thumbSide} />
          )}
        </Pressable>
      </View>
    </Entrance>
  )
}

function LiquidThumb({ goal, places, thumbSide }: LiquidThumbProps) {
  const styles = useStyles(createStyles)
  const pose = useMarkerPose(goal)
  const center = (pose.left.at + pose.right.at) / 2

  return (
    <>
      <View
        style={[styles.trackOn, { opacity: readSwitchShare(places, center) }]}
      />

      <MarkerPlate
        pose={pose}
        radius={thumbSide}
        raised={false}
        style={styles.thumb}
        thickness={thumbSide}
      />
    </>
  )
}

function ClassicThumb({ isOn, places, thumbSide }: ClassicThumbProps) {
  const styles = useStyles(createStyles)
  const { onShare, left } = useThumbSlide(isOn, places)
  const thumbShape = {
    width: thumbSide,
    height: thumbSide,
    borderRadius: thumbSide,
  }

  return (
    <>
      <Animated.View style={[styles.trackOn, { opacity: onShare }]} />

      <MarkerLane>
        <Animated.View
          style={[
            styles.thumb,
            thumbShape,
            { transform: [{ translateX: left }] },
          ]}
        />
      </MarkerLane>
    </>
  )
}

const TOUCH_MARGIN = 12

const TRACK_WIDTH = 36
const TRACK_HEIGHT = 20
const THUMB_SIDE = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    track: {
      overflow: 'hidden',
      backgroundColor: design.emptyControl,
    },
    draggable: scrollsUpAndDown,
    trackMedium: {
      width: TRACK_WIDTH,
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT,
    },
    trackSmall: {
      width: design.switchWidthSmall,
      height: design.switchHeightSmall,
      borderRadius: design.switchHeightSmall,
    },
    trackOn: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: design.chosenControl,
    },
    thumb: {
      backgroundColor: design.background,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickSwitchSize(size: SwitchSize, styles: Styles, design: Design) {
  switch (size) {
    case 'sm':
      return {
        track: styles.trackSmall,
        trackWidth: design.switchWidthSmall,
        thumbSide: design.switchThumbSmall,
      }

    case 'md':
      return {
        track: styles.trackMedium,
        trackWidth: TRACK_WIDTH,
        thumbSide: THUMB_SIDE,
      }
  }
}

prepareStyles(createStyles)
