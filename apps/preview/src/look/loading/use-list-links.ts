import { type RefObject, useEffect, useEffectEvent } from 'react'

import { listedPieces, writePieceAddress } from '../list/list-groups'
import type { SignName } from '../list/signs'

interface ListLinkActions {
  // The mouse or the keyboard rests on a link, so its page may start to load.
  onRest: (name: SignName) => void
  onOpen: (name: SignName) => void
}

// A mouse on its way over many names asks for none of them.
const REST_TIME = 65

export function useListLinks(
  listPlace: RefObject<HTMLElement | null>,
  { onRest, onOpen }: ListLinkActions,
) {
  const startLoading = useEffectEvent(onRest)
  const openPage = useEffectEvent(onOpen)

  useEffect(
    function followLinks() {
      const list = listPlace.current

      if (list == null) {
        return
      }

      let restTimer: ReturnType<typeof setTimeout> | undefined

      function waitForRest(event: Event) {
        const name = findLinkedName(event.target)

        clearTimeout(restTimer)

        if (name != null) {
          restTimer = setTimeout(function startPage() {
            startLoading(name)
          }, REST_TIME)
        }
      }

      // A finger that scrolls the list also touches names, so only a mouse and
      // the keyboard start early.
      function followPointer(event: PointerEvent) {
        if (event.pointerType == 'mouse') {
          waitForRest(event)
        }
      }

      function stopWaiting() {
        clearTimeout(restTimer)
      }

      function followClick(event: MouseEvent) {
        const name = findLinkedName(event.target)
        const opensAnotherTab = event.metaKey || event.ctrlKey || event.shiftKey

        if (name != null && opensAnotherTab == false) {
          event.preventDefault()
          event.stopPropagation()
          stopWaiting()
          openPage(name)
        }
      }

      const listening = new AbortController()
      const { signal } = listening

      list.addEventListener('pointerover', followPointer, { signal })
      list.addEventListener('pointerleave', stopWaiting, { signal })
      list.addEventListener('focusin', waitForRest, { signal })
      list.addEventListener('click', followClick, { signal, capture: true })

      return function stopFollowing() {
        stopWaiting()
        listening.abort()
      }
    },
    [listPlace],
  )
}

function findLinkedName(target: EventTarget | null): SignName | undefined {
  if (target instanceof Element == false) {
    return undefined
  }

  const address = target.closest('a[href]')?.getAttribute('href')

  const linkedPiece = listedPieces.find(function hasAddress({ name }) {
    return writePieceAddress(name) == address
  })

  return linkedPiece?.name
}
