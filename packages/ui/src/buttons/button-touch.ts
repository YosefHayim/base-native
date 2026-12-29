import { type GestureResponderEvent, Platform } from 'react-native'
import { keepShare } from '../motion/liquid-body'
import type { ButtonTouch } from './button-liquid-body'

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
