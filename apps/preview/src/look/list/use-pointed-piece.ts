import { type RefObject, useEffect, useRef, useState } from 'react'

import { listedPieces, writePieceAddress } from './list-groups'
import type { SignName } from './signs'

export interface PointedPiece {
  name: SignName
  // The middle of its line in the window, where the card points to.
  middle: number
}

const WAIT_BEFORE_OPENING = 120
// Shorter, because the card is already there. Still long enough that a mouse
// on its way over many names asks for none of them.
const WAIT_BEFORE_CHANGING = 80

const MOUSE_PEOPLE = '(hover: hover) and (pointer: fine)'

// Which name of the list the mouse or the keyboard rests on.
export function usePointedPiece(listPlace: RefObject<HTMLElement | null>) {
  const [pointed, setPointed] = useState<PointedPiece | null>(null)
  const [hasEntered, setHasEntered] = useState(false)
  const isOpen = useRef(false)

  useEffect(
    function followList() {
      const list = listPlace.current

      if (list == null || window.matchMedia(MOUSE_PEOPLE).matches == false) {
        return
      }

      let currentLink: Element | null = null
      let waiting: ReturnType<typeof setTimeout> | undefined

      function showPiece(link: Element | null) {
        const nextPointed = readPointedPiece(link)

        isOpen.current = nextPointed != null
        setPointed(nextPointed)
      }

      function waitFor(link: Element) {
        let wait = WAIT_BEFORE_OPENING

        if (isOpen.current) {
          wait = WAIT_BEFORE_CHANGING
        }

        clearTimeout(waiting)
        waiting = setTimeout(function showLater() {
          showPiece(link)
        }, wait)
      }

      function followMouse(event: Event) {
        const link = findLink(event.target)

        setHasEntered(true)

        if (link != null && link != currentLink) {
          currentLink = link
          waitFor(link)
        }
      }

      function followKeyboard(event: FocusEvent) {
        const link = findLink(event.target)

        if (link?.matches(':focus-visible') == true) {
          currentLink = link
          setHasEntered(true)
          waitFor(link)
        }
      }

      function hide() {
        currentLink = null
        clearTimeout(waiting)
        showPiece(null)
      }

      // The name stays the current one, so the card only comes back for another.
      function hideWithEscape(event: KeyboardEvent) {
        if (event.key == 'Escape') {
          clearTimeout(waiting)
          showPiece(null)
        }
      }

      function hideAfterKeyboard(event: FocusEvent) {
        const nextLink = findLink(event.relatedTarget)

        if (nextLink == null && list?.matches(':hover') == false) {
          hide()
        }
      }

      function followScroll() {
        if (isOpen.current) {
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
      window.addEventListener('keydown', hideWithEscape, { signal })
      window.addEventListener('blur', hide, { signal })

      return function stopFollowing() {
        clearTimeout(waiting)
        listening.abort()
      }
    },
    [listPlace],
  )

  return { pointed, hasEntered }
}

function findLink(target: EventTarget | null): Element | null {
  if (target instanceof Element == false) {
    return null
  }

  return target.closest('a[href]')
}

function readPointedPiece(link: Element | null): PointedPiece | null {
  const address = link?.getAttribute('href')

  const piece = listedPieces.find(function hasAddress({ name }) {
    return writePieceAddress(name) == address
  })

  if (link == null || piece == null) {
    return null
  }

  const edges = link.getBoundingClientRect()

  return { name: piece.name, middle: edges.top + edges.height / 2 }
}
