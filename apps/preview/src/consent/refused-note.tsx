import './consent.css'

import { type KeyboardEvent, useEffect, useRef } from 'react'

import { CloseButton } from './close-button'
import { words } from './words'

interface RefusedNoteProps {
  onClose: () => void
}

// The browser answered for this visitor. There is nothing left to choose.
export function RefusedNote({ onClose }: RefusedNoteProps) {
  const card = useRef<HTMLElement>(null)

  useEffect(function takeFocus() {
    card.current?.focus({ preventScroll: true })
  }, [])

  function closeWithEscape(event: KeyboardEvent) {
    if (event.key == 'Escape') {
      onClose()
    }
  }

  return (
    <div className="consent">
      <section
        aria-label={words.banner}
        className="consent-card"
        ref={card}
        role="dialog"
        tabIndex={-1}
        onKeyDown={closeWithEscape}
      >
        <h2>{words.browserTitle}</h2>
        <p>{words.browserLine}</p>
        <CloseButton onClose={onClose} />
      </section>
    </div>
  )
}
