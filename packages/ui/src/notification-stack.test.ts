import { describe, expect, test } from 'vitest'

import {
  HEADER_HEIGHT,
  placeCard,
  readStackHeight,
  readTrail,
} from './notification-stack-places'

const cardHeight = 80

function readLowerEdge(index: number) {
  const card = placeCard({ index, isOpen: false, cardHeight })

  return card.top + cardHeight / 2 + (cardHeight * card.scale) / 2
}

describe('a pile', function describePile() {
  test('shows an even edge of the two cards behind the first', function run() {
    expect(readLowerEdge(0)).toBe(80)
    expect(readLowerEdge(1)).toBeCloseTo(89)
    expect(readLowerEdge(2)).toBeCloseTo(98)
  })

  test('hides every card further behind', function run() {
    const fourthCard = placeCard({ index: 3, isOpen: false, cardHeight })

    expect(fourthCard.opacity).toBe(0)
    expect(readLowerEdge(3)).toBe(readLowerEdge(2))
  })

  test('is as high as what can be seen of it', function run() {
    const pile = { isOpen: false, cardHeight }

    expect(readStackHeight({ ...pile, count: 0 })).toBe(0)
    expect(readStackHeight({ ...pile, count: 1 })).toBe(80)
    expect(readStackHeight({ ...pile, count: 9 })).toBe(98)
  })
})

describe('a fan', function describeFan() {
  test('gives every card its own place below the buttons', function run() {
    const secondCard = placeCard({ index: 1, isOpen: true, cardHeight })

    expect(secondCard).toEqual({
      top: HEADER_HEIGHT + 88,
      scale: 1,
      opacity: 1,
    })
  })

  test('ends right below its last card', function run() {
    const lastCard = placeCard({ index: 2, isOpen: true, cardHeight })
    const height = readStackHeight({ count: 3, isOpen: true, cardHeight })

    expect(height).toBe(lastCard.top + cardHeight)
  })
})

describe('pulling the pile away', function describeTrail() {
  test('every card follows less than the one before it', function run() {
    expect(readTrail(0)).toBe(1)
    expect(readTrail(1)).toBeLessThan(readTrail(0))
    expect(readTrail(2)).toBeLessThan(readTrail(1))
    expect(readTrail(40)).toBeGreaterThan(0)
  })
})
