import { useEffect, useState } from 'react'

import { measureCardWidth } from './card-size'

export interface PointedPiece {
  name: string
  // The middle of its line in the window, where the card points to.
  middle: number
  listEnd: number
  cardWidth: number
  // What the question about counting takes at the lower edge of the window.
  questionHeight: number
}

const WAIT_BEFORE_OPENING = 160
// Shorter, because the card is already there. Still long enough that a mouse
// on its way over many names asks for none of them.
const WAIT_BEFORE_CHANGING = 80

const MOUSE_PEOPLE = '(hover: hover) and (pointer: fine)'

const LIST_ID = 'docs-list'
const NAMES_OF_COMPONENTS = 'a[href^="/components/"]'
const DRAWN_EXAMPLE =
  '#stage-object :is([data-testid=device],[data-testid=fitted-piece])'

// Which component of the list the mouse or the keyboard rests on.
export function usePointedPiece() {
  const [pointed, setPointed] = useState<PointedPiece | null>(null)

  useEffect(function followList() {
    const list = document.getElementById(LIST_ID)

    if (list == null || window.matchMedia(MOUSE_PEOPLE).matches == false) {
      return
    }

    let currentLink: Element | null = null
    let isOpen = false
    let waiting: ReturnType<typeof setTimeout> | undefined

    function showPiece(link: Element | null) {
      const nextPointed = readPointedPiece(link)

      isOpen = nextPointed != null
      setPointed(nextPointed)
    }

    function waitFor(link: Element) {
      let wait = WAIT_BEFORE_OPENING

      if (isOpen) {
        wait = WAIT_BEFORE_CHANGING
      }

      clearTimeout(waiting)
      waiting = setTimeout(function showLater() {
        showPiece(link)
      }, wait)
    }

    function followMouse(event: Event) {
      const link = findLink(event.target)

      if (link != null && link != currentLink) {
        currentLink = link
        waitFor(link)
      }
    }

    function followKeyboard(event: FocusEvent) {
      const link = findLink(event.target)

      if (link?.matches(':focus-visible') == true) {
        currentLink = link
        waitFor(link)
      }
    }

    function hide() {
      currentLink = null
      clearTimeout(waiting)
      showPiece(null)
    }

    // The name stays the current one, so the card only comes back for another.
    function hideUntilTheNextName() {
      clearTimeout(waiting)
      showPiece(null)
    }

    function hideWithEscape(event: KeyboardEvent) {
      if (event.key == 'Escape') {
        hideUntilTheNextName()
      }
    }

    function hideAfterKeyboard(event: FocusEvent) {
      const nextLink = findLink(event.relatedTarget)

      if (nextLink == null && list?.matches(':hover') == false) {
        hide()
      }
    }

    function followScroll() {
      if (isOpen) {
        showPiece(currentLink)
      }
    }

    const listening = new AbortController()
    const { signal } = listening

    list.addEventListener('pointerover', followMouse, { signal })
    list.addEventListener('pointerleave', hide, { signal })
    list.addEventListener('focusin', followKeyboard, { signal })
    list.addEventListener('focusout', hideAfterKeyboard, { signal })
    list.addEventListener('scroll', followScroll, { signal, capture: true })
    list.addEventListener('click', hideUntilTheNextName, { signal })
    window.addEventListener('keydown', hideWithEscape, { signal })
    window.addEventListener('blur', hide, { signal })

    return function stopFollowing() {
      clearTimeout(waiting)
      listening.abort()
    }
  }, [])

  return pointed
}

function findLink(target: EventTarget | null): Element | null {
  if (target instanceof Element == false) {
    return null
  }

  return target.closest(NAMES_OF_COMPONENTS)
}

// The open page already shows its component.
function readPointedPiece(link: Element | null): PointedPiece | null {
  const list = document.getElementById(LIST_ID)

  if (link == null || list == null || link.hasAttribute('aria-current')) {
    return null
  }

  // The card would load the component only to look at it.
  if (navigator.connection?.saveData == true) {
    return null
  }

  const listEnd = list.getBoundingClientRect().right
  const cardWidth = measureCardWidth({
    listEnd,
    windowWidth: window.innerWidth,
    exampleStart: findExampleStart(),
  })

  if (cardWidth == null) {
    return null
  }

  const edges = link.getBoundingClientRect()
  const address = link.getAttribute('href') ?? ''

  return {
    name: address.replace('/components/', ''),
    middle: edges.top + edges.height / 2,
    listEnd,
    cardWidth,
    questionHeight: measureQuestion(),
  }
}

function measureQuestion(): number {
  const question = document.querySelector('.consent-card')

  if (question == null) {
    return 0
  }

  return window.innerHeight - question.getBoundingClientRect().top
}

function findExampleStart(): number | null {
  const parts = [...document.querySelectorAll(DRAWN_EXAMPLE)]
  const seenParts = parts
    .map(function measurePart(part) {
      return part.getBoundingClientRect()
    })
    .filter(function isInWindow({ top, bottom, width }) {
      return width > 0 && bottom > 0 && top < window.innerHeight
    })

  if (seenParts.length == 0) {
    return null
  }

  const starts = seenParts.map(function readStart({ left }) {
    return left
  })

  return Math.min(...starts)
}
