import {
  MarkerPlate,
  useIsRightToLeft,
  useMarkerPose,
} from 'base-native/moving-marker'
import {
  type MarkerFrame,
  type MarkerStrength,
  readHeldGoal,
  readRestingGoal,
} from 'base-native/moving-marker-shape'
import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
import { useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'

import { readKeySteps } from './choices'

interface LiquidThumbProps {
  label: string
  strength: MarkerStrength
}

export function LiquidSwitch({ label, strength }: LiquidThumbProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const start = useRef({ pageX: 0, center: 0 })
  const [isOn, setIsOn] = useState(true)
  const [heldCenter, setHeldCenter] = useState<number | null>(null)

  const farPlace = SWITCH_WIDTH - THUMB_SIDE - SWITCH_INSET
  const frames = [
    { left: SWITCH_INSET, width: THUMB_SIDE },
    { left: farPlace, width: THUMB_SIDE },
  ]
  const isThumbRight = isOn != isRightToLeft
  const restingFrame = { left: pickPlace(isThumbRight), width: THUMB_SIDE }

  const pose = useMarkerPose(pickGoal(), strength)
  const center = (pose.left.at + pose.right.at) / 2
  const shareRight = (center - SWITCH_WIDTH / 2) / (farPlace - SWITCH_INSET)
  const shareOn = pickShareOn()

  function pickPlace(isRight: boolean) {
    if (isRight) {
      return farPlace
    }

    return SWITCH_INSET
  }

  function pickGoal() {
    if (heldCenter == null) {
      return readRestingGoal(restingFrame, false)
    }

    return readHeldGoal({ center: heldCenter, frames })
  }

  function pickShareOn() {
    const wayOn = Math.min(Math.max(shareRight + 0.5, 0), 1)

    if (isRightToLeft) {
      return 1 - wayOn
    }

    return wayOn
  }

  function pickUp(event: GestureResponderEvent) {
    const restingCenter = restingFrame.left + THUMB_SIDE / 2

    start.current = { pageX: event.nativeEvent.pageX, center: restingCenter }
    setHeldCenter(restingCenter)
  }

  function carry(event: GestureResponderEvent) {
    const moved = event.nativeEvent.pageX - start.current.pageX

    setHeldCenter(start.current.center + moved)
  }

  function drop(event: GestureResponderEvent) {
    const moved = event.nativeEvent.pageX - start.current.pageX

    setHeldCenter(null)

    if (Math.abs(moved) < DRAG_STARTS_AT) {
      flip()
      return
    }

    const isDroppedRight = start.current.center + moved > SWITCH_WIDTH / 2

    setIsOn(isDroppedRight != isRightToLeft)
  }

  function letGo() {
    setHeldCenter(null)
  }

  function flip() {
    setIsOn(isOn == false)
  }

  function flipWithKeys(event: KeyDownEvent) {
    if (event.nativeEvent.key != ' ' && event.nativeEvent.key != 'Enter') {
      return
    }

    event.preventDefault()
    flip()
  }

  return (
    <View
      accessibilityActions={[{ name: 'activate' }]}
      accessibilityLabel={label}
      accessibilityRole="switch"
      accessible={true}
      aria-checked={isOn}
      hitSlop={12}
      onAccessibilityAction={flip}
      onKeyDown={flipWithKeys}
      onResponderGrant={pickUp}
      onResponderMove={carry}
      onResponderRelease={drop}
      onResponderTerminate={letGo}
      onStartShouldSetResponder={takeTouch}
      style={looks.switchTrack}
      tabIndex={0}
    >
      <View style={[looks.switchTrackOn, { opacity: shareOn }]} />
      <MarkerPlate
        pose={pose}
        radius={THUMB_SIDE}
        raised={false}
        strength={strength}
        style={looks.switchThumb}
        thickness={THUMB_SIDE}
      />
    </View>
  )
}

export function LiquidSlider({ label, strength }: LiquidThumbProps) {
  const [width, setWidth] = useState(0)
  const looks = useLooks(describeLooks)

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View onLayout={rememberWidth} style={looks.sliderRoom}>
      {width > 0 && (
        <SliderTrack label={label} strength={strength} width={width} />
      )}
    </View>
  )
}

interface SliderTrackProps extends LiquidThumbProps {
  width: number
}

function SliderTrack({ label, strength, width }: SliderTrackProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const start = useRef({ pageX: 0, center: 0 })
  const [amount, setAmount] = useState(40)
  const [heldCenter, setHeldCenter] = useState<number | null>(null)

  const travel = width - THUMB_SIDE
  const frames: MarkerFrame[] = [
    { left: 0, width: THUMB_SIDE },
    { left: travel, width: THUMB_SIDE },
  ]
  const pose = useMarkerPose(pickGoal(), strength)
  const center = (pose.left.at + pose.right.at) / 2

  function pickGoal() {
    if (heldCenter != null) {
      return readHeldGoal({ center: heldCenter, frames })
    }

    const left = (readShareRight(amount) / 100) * travel

    return readRestingGoal({ left, width: THUMB_SIDE }, false)
  }

  function readShareRight(shownAmount: number) {
    if (isRightToLeft) {
      return 100 - shownAmount
    }

    return shownAmount
  }

  function pickFillWidth() {
    if (isRightToLeft) {
      return width - center
    }

    return center
  }

  function moveTo(nextCenter: number) {
    const share = ((nextCenter - THUMB_SIDE / 2) / travel) * 100
    const keptShare = Math.min(Math.max(share, 0), 100)

    setHeldCenter(nextCenter)
    setAmount(Math.round(readShareRight(keptShare)))
  }

  function pickUp(event: GestureResponderEvent) {
    const { locationX, pageX } = event.nativeEvent
    const isOnThumb = Math.abs(locationX - center) <= THUMB_SIDE
    let grabbedCenter = locationX

    // A thumb taken at its edge must not jump under the finger.
    if (isOnThumb) {
      grabbedCenter = center
    }

    start.current = { pageX, center: grabbedCenter }
    moveTo(grabbedCenter)
  }

  function carry(event: GestureResponderEvent) {
    const moved = event.nativeEvent.pageX - start.current.pageX

    moveTo(start.current.center + moved)
  }

  function letGo() {
    setHeldCenter(null)
  }

  function step(steps: number) {
    setAmount(Math.min(Math.max(amount + steps * 10, 0), 100))
  }

  function stepWithKeys(event: KeyDownEvent) {
    const { key } = event.nativeEvent
    let steps = readKeySteps(key, isRightToLeft)

    if (steps == 0) {
      return
    }

    // On a slider up means more, in a list it means the one before.
    if (key == 'ArrowUp' || key == 'ArrowDown') {
      steps = -steps
    }

    event.preventDefault()
    step(steps)
  }

  function stepByScreenReader(event: { nativeEvent: { actionName: string } }) {
    if (event.nativeEvent.actionName == 'increment') {
      step(1)
      return
    }

    step(-1)
  }

  return (
    <View
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessible={true}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={amount}
      onAccessibilityAction={stepByScreenReader}
      onKeyDown={stepWithKeys}
      onResponderGrant={pickUp}
      onResponderMove={carry}
      onResponderRelease={letGo}
      onResponderTerminate={letGo}
      onResponderTerminationRequest={keepTouch}
      onStartShouldSetResponder={takeTouch}
      style={looks.slider}
      tabIndex={0}
    >
      <View pointerEvents="none" style={looks.sliderTrack}>
        <View style={[looks.sliderFill, { width: pickFillWidth() }]} />
      </View>
      <MarkerPlate
        pose={pose}
        radius={THUMB_SIDE}
        strength={strength}
        style={looks.sliderThumb}
        thickness={THUMB_SIDE}
      />
    </View>
  )
}

const DRAG_STARTS_AT = 4
const SWITCH_WIDTH = 36
const SWITCH_HEIGHT = 20
const SWITCH_INSET = 2
const THUMB_SIDE = 16

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    switchTrack: {
      width: SWITCH_WIDTH,
      height: SWITCH_HEIGHT,
      borderRadius: SWITCH_HEIGHT / 2,
      backgroundColor: theme.switchTrack,
      cursor: 'pointer',
      touchAction: 'pan-y',
    },
    switchTrackOn: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: SWITCH_HEIGHT / 2,
      backgroundColor: theme.primary,
    },
    switchThumb: {
      backgroundColor: theme.background,
    },
    sliderRoom: {
      width: '100%',
      height: 32,
    },
    slider: {
      height: 32,
      justifyContent: 'center',
      cursor: 'pointer',
      touchAction: 'pan-y',
      userSelect: 'none',
    },
    sliderTrack: {
      height: 6,
      overflow: 'hidden',
      borderRadius: 3,
      backgroundColor: theme.secondary,
    },
    sliderFill: {
      height: '100%',
      backgroundColor: theme.primary,
    },
    sliderThumb: {
      borderWidth: 1,
      borderColor: theme.primary,
    },
  })

  return looks
}

prepareLooks(describeLooks)
