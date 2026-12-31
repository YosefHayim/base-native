import {
  type ComponentRef,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  Platform,
  type PressableProps,
  type View,
} from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import type {
  ButtonNudge,
  ButtonPlate,
} from '../press-movements/press-movement'
import { pressedButton } from '../pressed-button'

// Where a finger touches a button, from the side where reading starts, and how
// far down as a share of its height.
export interface ButtonTouch {
  across: number
  down: number
}

interface ButtonFrame {
  left: number
  right: number
  top: number
  height: number
}

interface PressOnButton {
  event: GestureResponderEvent
  frame: ButtonFrame | undefined
  isRightToLeft: boolean
}

// Null for a press from the keyboard, which has no place.
export function readButtonTouch({
  event,
  frame,
  isRightToLeft,
}: PressOnButton): ButtonTouch | null {
  const { pageX, pageY } = event.nativeEvent

  if (frame == null || Number.isFinite(pageX) == false) {
    return null
  }

  const left = pageX - readPageOffset('scrollX')
  const top = pageY - readPageOffset('scrollY')
  const fromTop = (top - frame.top) / Math.max(frame.height, 1)
  const down = Math.min(Math.max(fromTop, 0), 1)

  if (isRightToLeft) {
    return { across: frame.right - left, down }
  }

  return { across: left - frame.left, down }
}

// A browser counts a touch from the top of the page, a phone from the screen.
function readPageOffset(name: 'scrollX' | 'scrollY'): number {
  if (Platform.OS != 'web') {
    return 0
  }

  const page: Record<string, unknown> = globalThis
  const offset = page[name]

  if (typeof offset == 'number') {
    return offset
  }

  return 0
}

// How far around a low button a finger still counts.
export function readTouchMargin(buttonHeight: number) {
  if (buttonHeight >= TOUCH_SIDE) {
    return 0
  }

  return (TOUCH_SIDE - buttonHeight) / 2
}

interface PressHandlers {
  onPress: (() => void) | undefined
  onPressIn: PressableProps['onPressIn']
  onRefusedPress: (() => void) | undefined
}

export type LatestPress = RefObject<PressHandlers>

interface ButtonPress {
  plate: ButtonPlate
  isDisabled: boolean
  isBlocked: boolean
  // False for a still button, which needs no place of the finger.
  followsFinger: boolean
  latestPress: LatestPress
}

interface Felt {
  touch: ButtonTouch | null
  nudge: ButtonNudge
}

const NOTHING_FELT: Felt = {
  touch: null,
  nudge: { number: 0, kind: 'refusal' },
}

// Apps write onPress as a new function in every drawing. The ref stays the same
// one, so a new onPress doesn't make the whole button draw again, and a press
// still calls the newest.
export function useLatestPress(newestHandlers: PressHandlers): LatestPress {
  const latestPress = useRef(newestHandlers)

  useLayoutEffect(function rememberNewestHandlers() {
    latestPress.current = newestHandlers
  })

  return latestPress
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
    press.latestPress.current.onPressIn?.(event)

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
    const { onPress, onRefusedPress } = press.latestPress.current

    if (press.isDisabled) {
      nudgePlate('refusal')
      onRefusedPress?.()
      return
    }

    if (press.isBlocked || onPress == null) {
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

    onPress()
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
