import { describe, expect, it } from 'vitest'

import {
  dropLastAnswer,
  joinSentences,
  listCardsLeft,
  readKnewFromSide,
  readProgress,
} from './flashcards-rules'

const cardIds = ['bread', 'milk', 'salt', 'egg', 'rice']

function knew(id: string) {
  return { id, knew: true }
}

function missed(id: string) {
  return { id, knew: false }
}

describe('the cards left to learn', () => {
  it('drops a card that was known', () => {
    expect(listCardsLeft(cardIds, [knew('bread')])).toEqual([
      'milk',
      'salt',
      'egg',
      'rice',
    ])
  })

  it('brings a missed card back after three others', () => {
    expect(listCardsLeft(cardIds, [missed('bread')])).toEqual([
      'milk',
      'salt',
      'egg',
      'bread',
      'rice',
    ])
  })

  it('brings a missed card back at the end when few are left', () => {
    expect(listCardsLeft(['bread', 'milk'], [missed('bread')])).toEqual([
      'milk',
      'bread',
    ])
  })

  it('shows the last card again until it is known', () => {
    expect(listCardsLeft(['salt'], [missed('salt')])).toEqual(['salt'])
    expect(listCardsLeft(['salt'], [missed('salt'), knew('salt')])).toEqual([])
  })

  it('ignores answers to cards the app has taken away', () => {
    expect(listCardsLeft(['milk'], [missed('gone')])).toEqual(['milk'])
  })
})

describe('the progress', () => {
  const answers = [
    knew('bread'),
    missed('milk'),
    missed('salt'),
    missed('salt'),
    knew('milk'),
  ]

  it('counts a card as known only once it left the deck', () => {
    const progress = readProgress(cardIds, answers)

    expect(progress.known).toBe(2)
    expect(progress.comingBack).toBe(1)
    expect(progress.knownAtOnce).toBe(1)
  })

  it('lists the card that was missed most often first', () => {
    expect(readProgress(cardIds, answers).hardIds).toEqual(['salt', 'milk'])
  })
})

describe('taking an answer back', () => {
  it('takes back only the last one', () => {
    const answers = [missed('milk'), knew('milk')]

    expect(dropLastAnswer(cardIds, answers)).toEqual([missed('milk')])
  })

  it('skips an answer to a card that is gone', () => {
    const answers = [knew('milk'), knew('gone')]

    expect(dropLastAnswer(cardIds, answers)).toEqual([knew('gone')])
  })
})

describe('what a screen reader says', () => {
  it('ends every sentence once', () => {
    expect(joinSentences(['the bill', 'Why?', 'Por favor.'])).toBe(
      'the bill. Why? Por favor.',
    )
  })
})

describe('the side of a throw', () => {
  it('is forward in the direction people read', () => {
    expect(readKnewFromSide('right', false)).toBe(true)
    expect(readKnewFromSide('left', false)).toBe(false)
    expect(readKnewFromSide('left', true)).toBe(true)
    expect(readKnewFromSide('right', true)).toBe(false)
  })
})
