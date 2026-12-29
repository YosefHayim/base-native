import { type RefObject, useEffect } from 'react'
import { Platform } from 'react-native'

import { goesWithThePage, type Place } from './toss-bin-flight'

// The little of a browser element that a phone's type list leaves out.
interface FingerEvent {
  touches: ArrayLike<{ clientX: number; clientY: number }>
  preventDefault: () => void
}

interface PageElement {
  addEventListener: (
    name: 'touchstart' | 'touchmove',
    listener: (event: FingerEvent) => void,
    options: { passive: boolean },
  ) => void
  removeEventListener: (
    name: 'touchstart' | 'touchmove',
    listener: (event: FingerEvent) => void,
  ) => void
}

// In a browser a finger that starts away from the bin scrolls the page, and any
// other finger carries the thing. The first move decides.
export function useScrollsUnlessThrown(thingRef: RefObject<unknown>) {
  useEffect(
    function watchFirstMove() {
      const element = thingRef.current

      if (Platform.OS != 'web' || isPageElement(element) == false) {
        return
      }

      const thing = element
      let start: Place | null = null
      let isScrolling = false

      function rememberStart(event: FingerEvent) {
        start = readFinger(event)
        isScrolling = false
      }

      function stopScrolling(event: FingerEvent) {
        const finger = readFinger(event)

        if (start != null && finger != null) {
          const moved = { x: finger.x - start.x, y: finger.y - start.y }

          isScrolling = goesWithThePage(moved)
          start = null
        }

        if (isScrolling == false) {
          event.preventDefault()
        }
      }

      thing.addEventListener('touchstart', rememberStart, { passive: true })
      thing.addEventListener('touchmove', stopScrolling, { passive: false })

      return function stopWatching() {
        thing.removeEventListener('touchstart', rememberStart)
        thing.removeEventListener('touchmove', stopScrolling)
      }
    },
    [thingRef],
  )
}

function readFinger({ touches }: FingerEvent): Place | null {
  const [touch] = Array.from(touches)

  if (touch == null) {
    return null
  }

  return { x: touch.clientX, y: touch.clientY }
}

function isPageElement(node: unknown): node is PageElement {
  return typeof node == 'object' && node != null && 'addEventListener' in node
}
