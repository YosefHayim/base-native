import { type ComponentRef, useRef, useState } from 'react'
import type { GestureResponderEvent, View } from 'react-native'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { type ButtonTouch, readButtonTouch } from './button/touch'
import type { ButtonNudge, ButtonPlate } from './press-movements/press-movement'
import { pressedButton } from './pressed-button'

interface ButtonPress {
  plate: ButtonPlate
  isDisabled: boolean
  isBlocked: boolean
  // False for a still button, which needs no place of the finger.
  followsFinger: boolean
  onPress: (() => void) | undefined
  onPressIn: ((event: GestureResponderEvent) => void) | undefined
  onRefusedPress: (() => void) | undefined
}

interface Felt {
  touch: ButtonTouch | null
  nudge: ButtonNudge
}

const NOTHING_FELT: Felt = {
  touch: null,
  nudge: { number: 0, kind: 'refusal' },
}

// What happens when a finger, a mouse or a keyboard presses the button.
export function useButtonPress(press: ButtonPress) {
  const isRightToLeft = useRightToLeft()
  const node = useRef<ComponentRef<typeof View>>(null)
  const [felt, setFelt] = useState(NOTHING_FELT)

  function nudgePlate(kind: ButtonNudge['kind']) {
    setFelt(function pushAgain(lastFelt) {
      const nudge = { number: lastFelt.nudge.number + 1, kind }

      return { touch: lastFelt.touch, nudge }
    })
  }

  function handlePressIn(event: GestureResponderEvent) {
    press.onPressIn?.(event)

    if (press.followsFinger == false) {
      return
    }

    const frame = node.current?.getBoundingClientRect()
    const touch = readButtonTouch({ event, frame, isRightToLeft })

    setFelt(function moveFinger(lastFelt) {
      return { touch, nudge: lastFelt.nudge }
    })
  }

  function handlePress(event: GestureResponderEvent) {
    if (press.isDisabled) {
      nudgePlate('refusal')
      press.onRefusedPress?.()
      return
    }

    if (press.isBlocked || press.onPress == null) {
      return
    }

    // A toast that this press calls for comes out of this button.
    pressedButton.remember({
      node: event?.currentTarget,
      color: readToastColor(press.plate),
      radius: press.plate.corner,
      onDrop: function moveWithDrop(way) {
        nudgePlate(`drop-${way}`)
      },
    })

    press.onPress()
  }

  // A press that nobody takes still belongs to what is behind the button.
  function refuseAndPassOn() {
    nudgePlate('refusal')

    return false
  }

  return {
    node,
    touch: felt.touch,
    nudge: felt.nudge,
    handlePressIn,
    handlePress,
    refuseAndPassOn,
  }
}

function readToastColor(plate: ButtonPlate): string | null {
  if (plate.hasPlate) {
    return plate.color
  }

  return null
}
