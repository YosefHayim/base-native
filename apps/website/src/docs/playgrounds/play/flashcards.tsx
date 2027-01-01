import { Flashcards } from 'touchmade/flashcards'

import copy from '@/copy/flashcards.json'

import { createPlayground } from '@/docs/playground-section/playground'

const deckWidth = { width: 300, maxWidth: '100%' } as const

export const flashcardsPlayground = createPlayground({
  control: Flashcards,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/flashcards': { Flashcards },
  },
  start: (
    <Flashcards
      cardHeight={220}
      cards={[
        {
          id: 'bill',
          front: 'a conta',
          back: 'the bill',
          note: 'A conta, por favor.',
        },
        { id: 'change', front: 'o troco', back: 'the change' },
        { id: 'receipt', front: 'o recibo', back: 'the receipt' },
      ]}
      style={deckWidth}
    />
  ),
  leavesOut: ['value', 'defaultValue', 'finish'],
  kinds: {
    cardHeight: { type: 'number', least: 180, most: 360, step: 10 },
  },
})
