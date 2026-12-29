import './support.css'

import {
  type AnimationEvent as ReactAnimationEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import { useDirection } from 'touchmade/direction'
import { Icon } from 'touchmade/icon'

import { isPageBusy } from '@/offer/busy-page'

import { LatteHeart } from './latte/latte-heart'
import { supportWords } from './words'

interface SupportInvitationProps {
  copiedCount: number
  supportPage: string
  // The invitation has left the window.
  onGone: () => void
}

// Lies over a corner of the page and never takes the focus: whoever copies a
// component goes on working.
export function SupportInvitation({
  copiedCount,
  supportPage,
  onGone,
}: SupportInvitationProps) {
  const words = supportWords[useDirection()]
  const [isLeaving, setIsLeaving] = useState(false)
  const [focusedBefore] = useState(readFocusedElement)
  const place = useRef<HTMLDivElement>(null)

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
      inert={isLeaving}
      ref={place}
      onAnimationEnd={followAnimation}
    >
      <section aria-label={words.invitation} className="support-card">
        <LatteHeart />

        <button
          aria-label={words.close}
          className="support-close"
          type="button"
          onClick={leave}
        >
          <Icon color="currentColor" height={18} name="close" width={18} />
        </button>

        <h2>{words.title.replace('{count}', `${copiedCount}`)}</h2>
        <p>{words.line}</p>

        <a
          className="support-button"
          href={supportPage}
          rel="noreferrer"
          target="_blank"
          onClick={leave}
        >
          <Icon color="currentColor" height={18} name="coffee" width={18} />
          {words.support}
        </a>
      </section>
    </div>
  )
}

function readFocusedElement() {
  return document.activeElement
}
