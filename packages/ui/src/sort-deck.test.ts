import { describe, expect, it } from 'vitest'

import {
  findLastUndoable,
  listWaitingItems,
  readThrownSide,
} from './sort-deck-rules'

const stillHand = {
  movedRight: 0,
  movedDown: 0,
  speedRight: 0,
  speedDown: 0,
  width: 300,
  height: 220,
  hasUp: true,
}

describe('throwing a card', () => {
  it('decides a card dragged far to a side', () => {
    expect(readThrownSide({ ...stillHand, movedRight: 120 })).toBe('right')
    expect(readThrownSide({ ...stillHand, movedRight: -120 })).toBe('left')
  })

  it('keeps a card that was moved only a little and slowly', () => {
    expect(readThrownSide({ ...stillHand, movedRight: 90 })).toBeUndefined()
  })

  it('decides a short quick flick, but not a twitch', () => {
    const flick = { ...stillHand, speedRight: 0.9 }

    expect(readThrownSide({ ...flick, movedRight: 40 })).toBe('right')
    expect(readThrownSide({ ...flick, movedRight: 10 })).toBeUndefined()
  })

  it('keeps a card flicked back toward the middle', () => {
    const changedMind = { ...stillHand, movedRight: 200, speedRight: -0.9 }

    expect(readThrownSide(changedMind)).toBeUndefined()
  })

  it('throws up only when up has a meaning', () => {
    const upward = { ...stillHand, movedDown: -120 }

    expect(readThrownSide(upward)).toBe('up')
    expect(readThrownSide({ ...upward, hasUp: false })).toBeUndefined()
  })

  it('never decides by dragging down', () => {
    expect(readThrownSide({ ...stillHand, movedDown: 200 })).toBeUndefined()
  })
})

describe('the deck', () => {
  const cards = [{ id: 'taxi' }, { id: 'hotel' }]

  it('holds the cards without a decision, by id', () => {
    const waiting = listWaitingItems(cards, [{ id: 'taxi', side: 'left' }])

    expect(waiting).toEqual([{ id: 'hotel' }])
  })

  it('undoes the latest decision whose card is still there', () => {
    const last = findLastUndoable(cards, [
      { id: 'taxi', side: 'left' },
      { id: 'removed', side: 'right' },
    ])

    expect(last?.id).toBe('taxi')
  })
})
