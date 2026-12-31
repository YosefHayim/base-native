import { useEffect, useState } from 'react'

interface VisibleArea {
  height: number
  offsetTop: number
  addEventListener: (eventName: string, tell: () => void) => void
  removeEventListener: (eventName: string, tell: () => void) => void
}

// The controls type-check without the browser's own types.
declare const window: {
  innerHeight: number
  visualViewport: VisibleArea | null
}

declare const document: { activeElement: unknown }

export function readFocusedField(): unknown {
  return document.activeElement
}

// The bars of the browser come and go too, but they are never this high.
const LOWEST_KEYBOARD = 120

// A browser tells nothing about its keyboard, only how much of the page is
// still visible.
export function useKeyboardTop(): number | null {
  const [keyboardTop, setKeyboardTop] = useState<number | null>(null)

  useEffect(function followVisibleArea() {
    const visibleArea = window.visualViewport

    if (visibleArea == null) {
      return
    }

    const area = visibleArea

    function rememberKeyboard() {
      const visibleBottom = area.offsetTop + area.height

      if (window.innerHeight - area.height < LOWEST_KEYBOARD) {
        setKeyboardTop(null)
        return
      }

      setKeyboardTop(visibleBottom)
    }

    area.addEventListener('resize', rememberKeyboard)
    area.addEventListener('scroll', rememberKeyboard)

    return function stopFollowing() {
      area.removeEventListener('resize', rememberKeyboard)
      area.removeEventListener('scroll', rememberKeyboard)
    }
  }, [])

  return keyboardTop
}
