import { type ComponentRef, useLayoutEffect, useRef, useState } from 'react'
import type { View } from 'react-native'

import { SHORTEST_SCREEN, TALLEST_SCREEN } from './screen-height'

const LOOK_AGAIN_MILLISECONDS = 250

// The height for the screen in the window of a browser: as tall as what it
// shows, so nothing is cut off. It only grows, so the window never jumps back
// and forth while somebody uses the screen.
export function useScreenHeight() {
  const screenRef = useRef<ComponentRef<typeof View>>(null)
  const [screenHeight, setScreenHeight] = useState(SHORTEST_SCREEN)

  useLayoutEffect(function growWithScreen() {
    const drawnScreen: unknown = screenRef.current

    if (drawnScreen instanceof HTMLElement == false) {
      return
    }

    const screen = drawnScreen

    function grow() {
      const missingHeight = readMissingHeight(screen)

      // One pixel is rounding. Growing for it would never end.
      if (missingHeight > 1) {
        const neededHeight = screen.clientHeight + missingHeight

        setScreenHeight(Math.min(TALLEST_SCREEN, neededHeight))
      }
    }

    // Another step of the screen, or its script that arrives, brings new parts.
    // A step that covers another marks it inert, which changes what counts.
    const partsWatcher = new MutationObserver(grow)

    partsWatcher.observe(screen, {
      attributeFilter: ['inert'],
      childList: true,
      subtree: true,
    })

    // What grows by its style alone, such as a part that unfolds, brings no new
    // parts, so the screen is also looked at a few times a second.
    const lookAgain = setInterval(grow, LOOK_AGAIN_MILLISECONDS)

    // Parts that are there already are measured before the first drawing.
    grow()

    return function stopWatching() {
      partsWatcher.disconnect()
      clearInterval(lookAgain)
    }
  }, [])

  return { screenHeight, screenRef }
}

// How many pixels of the screen can't be seen without scrolling.
function readMissingHeight(screen: HTMLElement) {
  const parts = [...screen.querySelectorAll<HTMLElement>('*')]

  // A small box that scrolls on purpose, such as a wheel, stays as it is.
  const mainScrollers = parts.filter(function isMainScroller(part) {
    // A walk keeps the screens underneath, and marks them as out of reach.
    const isCovered = part.closest('[inert]') != null

    if (isCovered || part.clientHeight <= screen.clientHeight / 2) {
      return false
    }

    const { overflowY } = getComputedStyle(part)

    return overflowY == 'auto' || overflowY == 'scroll'
  })

  const hiddenHeights = [screen, ...mainScrollers].map(
    function readHiddenHeight(part) {
      return part.scrollHeight - part.clientHeight
    },
  )

  return Math.max(0, ...hiddenHeights)
}
