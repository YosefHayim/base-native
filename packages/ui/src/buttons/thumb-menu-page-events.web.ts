import type { ReactNode } from 'react'

import type { ScreenPlace } from './thumb-menu-arc'

interface PageTouch {
  preventDefault: () => void
}

type TouchListener = (touch: PageTouch) => void

declare const window: { scrollX: number; scrollY: number }

declare const document: {
  addEventListener: (
    name: 'touchmove',
    listener: TouchListener,
    options: { passive: boolean },
  ) => void
  removeEventListener: (name: 'touchmove', listener: TouchListener) => void
}

interface PageClick {
  preventDefault: () => void
  stopPropagation: () => void
}

interface ClickHost {
  addEventListener: (
    name: 'click',
    listener: (click: PageClick) => void,
    onTheWayDown: boolean,
  ) => void
  removeEventListener: ClickHost['addEventListener']
}

function isClickHost(host: unknown): host is ClickHost {
  return typeof host == 'object' && host != null && 'addEventListener' in host
}

// A child's press must not run after the hold has opened the menu. React Native
// for web passes no capture handler on, so the page is asked directly.
export function watchHeldClicks(
  host: unknown,
  openedByThisPress: { current: boolean },
) {
  function stopHeldClick(click: PageClick) {
    if (openedByThisPress.current) {
      openedByThisPress.current = false
      click.preventDefault()
      click.stopPropagation()
    }
  }

  if (isClickHost(host) == false) {
    return function stopWatchingNothing() {}
  }

  host.addEventListener('click', stopHeldClick, true)

  return function stopWatching() {
    host.removeEventListener('click', stopHeldClick, true)
  }
}

// The browser's click is stopped above, so the children stay as they are.
export function holdBackPresses(
  children: ReactNode,
  _openedByThisPress: { current: boolean },
) {
  return children
}

// In a browser `left` is the left side in every language.
export function readStyleLeft({ left }: ScreenPlace) {
  return left
}

export function readPageScroll() {
  return { x: window.scrollX, y: window.scrollY }
}

// While the menu is open a sliding finger picks an action, so the page stays.
export function holdPageStill() {
  function stopScrolling(touch: PageTouch) {
    touch.preventDefault()
  }

  document.addEventListener('touchmove', stopScrolling, { passive: false })

  return function letPageMove() {
    document.removeEventListener('touchmove', stopScrolling)
  }
}
