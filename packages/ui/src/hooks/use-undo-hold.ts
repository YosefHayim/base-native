import { useEffect, useState } from 'react'
import {
  AccessibilityInfo,
  type FocusEvent,
  Platform,
  type PointerEvent,
} from 'react-native'

import { isKeyboardFocus } from '../device/undo-focus'

// While somebody is on the row, its time to undo must not run out under them.
export function useUndoHold() {
  const [isTouched, setIsTouched] = useState(false)
  const [isUnderMouse, setIsUnderMouse] = useState(false)
  const [isFocused, setIsFocused] = useState(false)

  const holdParts = {
    onTouchStart: function touch() {
      setIsTouched(true)
    },
    onTouchEnd: function letGo() {
      setIsTouched(false)
    },
    onTouchCancel: function letGo() {
      setIsTouched(false)
    },
    onPointerEnter: function comeWithMouse({ nativeEvent }: PointerEvent) {
      if (nativeEvent.pointerType == 'mouse') {
        setIsUnderMouse(true)
      }
    },
    onPointerLeave: function goAway() {
      setIsUnderMouse(false)
    },
    onFocus: function comeWithKeyboard(event: FocusEvent) {
      setIsFocused(isKeyboardFocus(event.target))
    },
    onBlur: function leaveWithKeyboard() {
      setIsFocused(false)
    },
  }

  return { isHeld: isTouched || isUnderMouse || isFocused, holdParts }
}

// Finding "Undo" takes longer with a screen reader. WCAG 2.2.1 asks for ten
// times the usual time.
export function useUndoSeconds(seconds: number): number {
  const [isReaderOn, setIsReaderOn] = useState(false)

  useEffect(function followScreenReader() {
    // A browser never tells, and React Native Web then always answers yes. There
    // the focus on "Undo" holds the time.
    if (Platform.OS == 'web') {
      return
    }

    const readerChanges = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      setIsReaderOn,
    )

    AccessibilityInfo.isScreenReaderEnabled().then(setIsReaderOn)

    return function stopFollowing() {
      readerChanges.remove()
    }
  }, [])

  if (isReaderOn) {
    return seconds * READER_TIMES
  }

  return seconds
}

const READER_TIMES = 10
