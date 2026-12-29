import './support.css'

import {
  type AnimationEvent as ReactAnimationEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'

import { isPageBusy } from '@/offer/busy-page'

import { CoinJar } from './jar/coin-jar'
import { LatteHeart } from './latte/latte-heart'
import { FreeReceipt } from './receipt/free-receipt'
import type { SupportLook } from './support-look'

interface SupportInvitationProps {
  look: SupportLook
  copiedNames: readonly string[]
  supportPage: string
  // The invitation has left the window.
  onGone: () => void
}

// Lies over a corner of the page and never takes the focus: whoever copies a
// component goes on working.
export function SupportInvitation({
  look,
  copiedNames,
  supportPage,
  onGone,
}: SupportInvitationProps) {
  const [isLeaving, setIsLeaving] = useState(false)
  const [focusedBefore] = useState(readFocusedElement)
  const place = useRef<HTMLDivElement>(null)

  const parts = { copiedNames, supportPage, onLeave: leave }

  // Whoever closes it with the keyboard goes back to where they were.
  function leave() {
    const hasFocus = place.current?.contains(document.activeElement)

    if (hasFocus && focusedBefore instanceof HTMLElement) {
      focusedBefore.focus({ preventScroll: true })
    }

    setIsLeaving(true)
  }

  function followAnimation(event: ReactAnimationEvent) {
    if (event.animationName == 'support-leave') {
      onGone()
    }
  }

  // A menu or a dialog that was opened over the invitation closes first.
  const closeWithEscape = useEffectEvent(function closeWithEscape(
    event: KeyboardEvent,
  ) {
    if (event.key == 'Escape' && isPageBusy() == false) {
      leave()
    }
  })

  useEffect(function listenForEscape() {
    window.addEventListener('keydown', closeWithEscape)

    return function stopListening() {
      window.removeEventListener('keydown', closeWithEscape)
    }
  }, [])

  return (
    <div
      className="support-place"
      data-leaving={isLeaving}
      data-look={look}
      inert={isLeaving}
      ref={place}
      onAnimationEnd={followAnimation}
    >
      {look == 'receipt' && <FreeReceipt {...parts} />}
      {look == 'latte' && <LatteHeart {...parts} />}
      {look == 'jar' && <CoinJar {...parts} />}
    </div>
  )
}

function readFocusedElement() {
  return document.activeElement
}
