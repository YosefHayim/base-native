import { type RefObject, useEffect, useRef } from 'react'
import { Platform } from 'react-native'

import { canPageScroll } from '../../lists-and-tables/reorder-list/page'

// The little of a browser element that a phone's type list leaves out.
interface PageTouch {
  touches: { length: number }
  preventDefault: () => void
}

type TouchName = 'touchstart' | 'touchmove' | 'touchend' | 'touchcancel'

interface TouchedElement {
  addEventListener: (
    name: TouchName,
    listener: (event: PageTouch) => void,
    options: { passive: boolean },
  ) => void
  removeEventListener: (
    name: TouchName,
    listener: (event: PageTouch) => void,
  ) => void
}

// In a browser on a phone, a map can fill the screen, and then nobody could
// scroll past it. So on a page that scrolls, one finger belongs to the page and
// two move the map, as on the maps of Google. Tells whose finger it is now.
export function usePageFinger(mapRef: RefObject<unknown>) {
  const isPageFinger = useRef(false)

  useEffect(
    function followFingers() {
      const map = mapRef.current

      if (Platform.OS != 'web' || isTouched(map) == false) {
        return
      }

      const element = map

      function rememberFinger(event: PageTouch) {
        isPageFinger.current =
          event.touches.length == 1 && canPageScroll(element)
      }

      // Everything else is for the map: the page may not scroll or grow with it.
      function keepPageStill(event: PageTouch) {
        if (isPageFinger.current == false) {
          event.preventDefault()
        }
      }

      function forgetFinger() {
        isPageFinger.current = false
      }

      element.addEventListener('touchstart', rememberFinger, { passive: true })
      element.addEventListener('touchmove', keepPageStill, { passive: false })
      element.addEventListener('touchend', forgetFinger, { passive: true })
      element.addEventListener('touchcancel', forgetFinger, { passive: true })

      return function stopFollowing() {
        element.removeEventListener('touchstart', rememberFinger)
        element.removeEventListener('touchmove', keepPageStill)
        element.removeEventListener('touchend', forgetFinger)
        element.removeEventListener('touchcancel', forgetFinger)
      }
    },
    [mapRef],
  )

  return isPageFinger
}

function isTouched(node: unknown): node is TouchedElement {
  return typeof node == 'object' && node != null && 'addEventListener' in node
}
