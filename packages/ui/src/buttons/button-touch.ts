import { type GestureResponderEvent, Platform } from 'react-native'
import { keepShare } from '../motion/liquid-body'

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
  const down = keepShare((top - frame.top) / Math.max(frame.height, 1))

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

const COMFORTABLE_TOUCH_HEIGHT = 44

// How far around a low button a finger still counts.
export function readTouchMargin(buttonHeight: number) {
  if (buttonHeight >= COMFORTABLE_TOUCH_HEIGHT) {
    return 0
  }

  return (COMFORTABLE_TOUCH_HEIGHT - buttonHeight) / 2
}
