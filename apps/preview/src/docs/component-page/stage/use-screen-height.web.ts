import { type ComponentRef, useLayoutEffect, useRef, useState } from 'react'
import type { View } from 'react-native'

import { DIALOG_SHARE } from '@/walks/dialog-size'

import { SHORTEST_SCREEN, TALLEST_SCREEN } from './screen-height'

// Parts arrive one after another, also the rows of a list, so the screen is
// measured once they rest. Half a second between two of them has been seen.
const CALM_MILLISECONDS = 800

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
    let nextMeasure: number | undefined

    function grow() {
      const wantedHeight = readWantedHeight(screen)

      setScreenHeight(function keepTaller(height) {
        return Math.max(height, wantedHeight)
      })
    }

    function growOnceCalm() {
      window.clearTimeout(nextMeasure)
      nextMeasure = window.setTimeout(grow, CALM_MILLISECONDS)
    }

    // What scrolls holds its words in a box of its own. That box changes size
    // when the words do, also when no part is added.
    const contentWatcher = new ResizeObserver(growOnceCalm)

    function lookAtParts() {
      for (const scroller of listScrollers(screen)) {
        for (const content of scroller.children) {
          contentWatcher.observe(content)
        }
      }

      growOnceCalm()
    }

    // Another step of the screen, or its script that arrives, brings new parts.
    // A step that covers another marks it inert, which changes what counts.
    const partsWatcher = new MutationObserver(lookAtParts)

    partsWatcher.observe(screen, {
      attributeFilter: ['inert'],
      childList: true,
      subtree: true,
    })
    lookAtParts()

    return function stopWatching() {
      partsWatcher.disconnect()
      contentWatcher.disconnect()
      window.clearTimeout(nextMeasure)
    }
  }, [])

  return { screenHeight, screenRef }
}

// The parts that scroll. A walk keeps the screens underneath, and marks them as
// out of reach.
function listScrollers(screen: HTMLElement) {
  const parts = [...screen.querySelectorAll<HTMLElement>('*')]

  return parts.filter(function isScroller(part) {
    const { overflowY } = getComputedStyle(part)
    const canScroll = overflowY == 'auto' || overflowY == 'scroll'

    return canScroll && part.closest('[inert]') == null
  })
}

// The height at which all of the screen is in sight. It is measured with the
// screen at its shortest each time, never at the height it was last given: what
// stretches with the window would otherwise ask for more and more.
function readWantedHeight(screen: HTMLElement) {
  const { flex, height } = screen.style

  screen.style.flex = 'none'
  screen.style.height = `${SHORTEST_SCREEN}px`

  // A small box that scrolls on purpose, such as a wheel, stays as it is.
  const mainScrollers = listScrollers(screen).filter(
    function isMainScroller(scroller) {
      return scroller.clientHeight > screen.clientHeight / 2
    },
  )
  const missingInScrollers = mainScrollers.map(function readMissing(scroller) {
    // The box of the words, so that a picture that swells for a moment
    // doesn't count.
    const content = scroller.firstElementChild

    if (content instanceof HTMLElement == false) {
      return 0
    }

    const missing = content.offsetHeight - scroller.clientHeight

    // A dialog gains less than the window does.
    if (scroller.clientWidth < screen.clientWidth) {
      return missing / DIALOG_SHARE
    }

    return missing
  })
  const missingOfScreen = screen.scrollHeight - screen.clientHeight
  const missing = Math.max(missingOfScreen, ...missingInScrollers)

  screen.style.flex = flex
  screen.style.height = height

  // One pixel is rounding.
  if (missing <= 1) {
    return SHORTEST_SCREEN
  }

  return Math.min(TALLEST_SCREEN, SHORTEST_SCREEN + Math.ceil(missing))
}
