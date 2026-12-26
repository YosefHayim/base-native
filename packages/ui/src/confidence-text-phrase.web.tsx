import { createElement } from 'react'

import type { PhraseProps } from './confidence-text-phrase'

interface PhraseKeyEvent {
  key: string
  preventDefault: () => void
}

// React Native Web turns a pressable Text into a button element, and a browser
// never breaks a button over two lines. A span wraps like the words around it.
export function Phrase({ text, levelLabel, isOpen, onPress }: PhraseProps) {
  function handleKeyDown(event: PhraseKeyEvent) {
    if (event.key != 'Enter' && event.key != ' ') {
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()
    onPress()
  }

  return createElement(
    'span',
    {
      'aria-expanded': isOpen,
      'aria-label': `${text}, ${levelLabel}`,
      onClick: onPress,
      onKeyDown: handleKeyDown,
      role: 'button',
      style: phraseLook,
      tabIndex: 0,
    },
    text,
  )
}

const phraseLook = {
  borderRadius: 4,
  cursor: 'pointer',
  outlineOffset: 4,
}
