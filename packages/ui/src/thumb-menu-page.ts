import { Children, cloneElement, isValidElement, type ReactNode } from 'react'
import {
  type GestureResponderEvent,
  I18nManager,
  type PressableProps,
} from 'react-native'

import type { ScreenPlace } from './thumb-menu-arc'

interface PressFlag {
  current: boolean
}

// A phone app has no page that scrolls by itself under a finger.
export function readPageScroll() {
  return { x: 0, y: 0 }
}

// A phone sends a child's press straight to the child. See holdBackPresses.
export function watchHeldClicks(
  _host: unknown,
  _openedByThisPress: PressFlag,
): () => void {
  return function stopWatching() {}
}

// A finger that slides is taken over from the child. One that opens the menu
// and lifts without moving is not, so the child's own press must stay quiet.
export function holdBackPresses(
  children: ReactNode,
  openedByThisPress: PressFlag,
) {
  return Children.map(children, function holdBackPress(child) {
    if (isValidElement<PressableProps>(child) == false) {
      return child
    }

    const { onPress } = child.props

    if (onPress == null) {
      return child
    }

    function pressUnlessHeld(event: GestureResponderEvent) {
      if (openedByThisPress.current == false) {
        onPress?.(event)
      }
    }

    return cloneElement(child, { onPress: pressUnlessHeld })
  })
}

export function holdPageStill(): () => void {
  return function letPageMove() {}
}

// A phone that reads from right to left counts `left` from the right side.
export function readStyleLeft({ left, width, screenWidth }: ScreenPlace) {
  if (I18nManager.getConstants().isRTL) {
    return screenWidth - left - width
  }

  return left
}
