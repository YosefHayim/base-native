import { type RefObject, useEffect, useEffectEvent } from 'react'
import { Platform } from 'react-native'

// The little of a browser element that a phone's type list leaves out.
interface TouchMove {
  preventDefault: () => void
}

interface PageElement {
  parentElement: PageElement | null
  ownerDocument: PageDocument
  scrollTop: number
  scrollHeight: number
  clientHeight: number
  getBoundingClientRect: () => ScreenEdges
  addEventListener: (
    name: 'touchmove',
    listener: (event: TouchMove) => void,
    options: { passive: boolean },
  ) => void
  removeEventListener: (
    name: 'touchmove',
    listener: (event: TouchMove) => void,
  ) => void
}

interface PageDocument {
  documentElement: PageElement
  defaultView: {
    getComputedStyle: (element: PageElement) => { overflowY: string }
  } | null
}

interface ScreenEdges {
  top: number
  bottom: number
}

// A browser only listens to who was there before the finger landed, so this
// waits all the time. The page stands still once a row is lifted.
export function useStillPage(frameRef: RefObject<unknown>, isStill: boolean) {
  const stopScrolling = useEffectEvent(function stopScrolling(
    event: TouchMove,
  ) {
    if (isStill) {
      event.preventDefault()
    }
  })

  useEffect(
    function listenToFinger() {
      const frame = readPageElement(frameRef.current)

      if (frame == null) {
        return
      }

      function handleTouchMove(event: TouchMove) {
        stopScrolling(event)
      }

      frame.addEventListener('touchmove', handleTouchMove, { passive: false })

      return function stopListening() {
        frame.removeEventListener('touchmove', handleTouchMove)
      }
    },
    [frameRef],
  )
}

export function readPageElement(node: unknown): PageElement | null {
  if (Platform.OS == 'web' && isPageElement(node)) {
    return node
  }

  return null
}

// Where the list begins on the screen. It moves when the page scrolls. A phone
// tells nothing about the page around the list, so there it stays 0.
export function readTopOnScreen(node: unknown): number {
  const element = readPageElement(node)

  if (element == null) {
    return 0
  }

  return element.getBoundingClientRect().top
}

// A browser counts a touch from the top of the whole page.
export function readFingerOnScreen(node: unknown, pageY: number): number {
  const element = readPageElement(node)

  if (element == null) {
    return pageY
  }

  return (
    pageY + element.ownerDocument.documentElement.getBoundingClientRect().top
  )
}

// The part of the screen in which the page around the list can be seen.
export function readPageWindow(element: PageElement): ScreenEdges {
  const page = element.ownerDocument.documentElement
  const scroller = findScroller(element)

  if (scroller == page) {
    return { top: 0, bottom: page.clientHeight }
  }

  const { top, bottom } = scroller.getBoundingClientRect()

  return {
    top: Math.max(top, 0),
    bottom: Math.min(bottom, page.clientHeight),
  }
}

export function scrollPageBy(element: PageElement, step: number) {
  findScroller(element).scrollTop += step
}

export function canPageScroll(node: unknown): boolean {
  const element = readPageElement(node)

  if (element == null) {
    return false
  }

  const { scrollHeight, clientHeight } = findScroller(element)

  return scrollHeight > clientHeight
}

function findScroller(element: PageElement): PageElement {
  const { documentElement, defaultView } = element.ownerDocument
  let parent = element.parentElement

  while (parent != null && defaultView != null) {
    const { overflowY } = defaultView.getComputedStyle(parent)
    const canScroll = overflowY == 'auto' || overflowY == 'scroll'

    if (canScroll && parent.scrollHeight > parent.clientHeight) {
      return parent
    }

    parent = parent.parentElement
  }

  return documentElement
}

function isPageElement(node: unknown): node is PageElement {
  return typeof node == 'object' && node != null && 'addEventListener' in node
}
