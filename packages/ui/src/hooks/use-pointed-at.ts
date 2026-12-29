import { useState } from 'react'
import type { PointerEvent } from 'react-native'

// Whether a mouse is over something or the keyboard is on it. A finger has no
// way to point, so on a phone it stays false.
export function usePointedAt() {
  const [isPointedAt, setIsPointedAt] = useState(false)

  function followPointer({ nativeEvent }: PointerEvent) {
    if (nativeEvent.pointerType == 'mouse') {
      setIsPointedAt(true)
    }
  }

  function remember() {
    setIsPointedAt(true)
  }

  function forget() {
    setIsPointedAt(false)
  }

  const pointerParts = {
    onBlur: forget,
    onFocus: remember,
    onPointerEnter: followPointer,
    onPointerLeave: forget,
  }

  return { isPointedAt, pointerParts }
}
