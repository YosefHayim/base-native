import { describe, expect, test } from 'vitest'

import {
  followSwipe,
  placeCard,
  readCardWidth,
  readKeyedCard,
  readSwipedCard,
} from './deep-carousel-places'

const cardCount = 5
const phone = { frameWidth: 340, cardWidth: readCardWidth(260, 340) }

function describeDeepCarousel() {
  test.each([320, 390, 1200])(
    'every card stays inside a frame of %i, and the ones behind still look out',
    function staysInside(frameWidth) {
      const cardWidth = readCardWidth(260, frameWidth)
      let lastEdge = 0

      for (const distance of [0, 1, 2]) {
        const { shift, scale } = placeCard(distance, { frameWidth, cardWidth })
        const outerEdge = shift + (scale * cardWidth) / 2

        expect(outerEdge).toBeLessThanOrEqual(frameWidth / 2 + 0.01)
        expect(outerEdge).toBeGreaterThan(lastEdge)
        lastEdge = outerEdge
      }
    },
  )

  test('a card further back is smaller, and the fourth one is out of sight', function getsSmaller() {
    const front = placeCard(0, phone)
    const second = placeCard(1, phone)
    const third = placeCard(2, phone)

    expect(front.scale).toBeGreaterThan(second.scale)
    expect(second.scale).toBeGreaterThan(third.scale)
    expect(placeCard(3, phone).opacity).toBe(0)
    expect(placeCard(8, phone).opacity).toBe(0)
  })

  test('the cards before and after stand on opposite sides', function mirrorsSides() {
    expect(placeCard(-1, phone).shift).toBe(-placeCard(1, phone).shift)
  })

  test.each([
    { movedCards: 0.2, speed: 0, turnsTo: 2 },
    { movedCards: 0.4, speed: 0, turnsTo: 3 },
    { movedCards: 0.1, speed: 2, turnsTo: 3 },
    { movedCards: -0.1, speed: -2, turnsTo: 1 },
    // Pulled one way and flung back the other way.
    { movedCards: 0.3, speed: -2, turnsTo: 2 },
    { movedCards: 9, speed: 0, turnsTo: 4 },
    { movedCards: -9, speed: 0, turnsTo: 0 },
  ])(
    'a swipe of $movedCards cards at speed $speed ends on card $turnsTo',
    function endsSwipe({ movedCards, speed, turnsTo }) {
      const card = readSwipedCard({
        startNumber: 2,
        movedCards,
        speed,
        cardCount,
      })

      expect(card).toBe(turnsTo)
    },
  )

  test('past the last card the finger only pulls a little', function resistsAtEnd() {
    const place = followSwipe({ startNumber: 4, movedCards: 1, cardCount })

    expect(place).toBeGreaterThan(4)
    expect(place).toBeLessThan(4.5)
  })

  test.each([
    { key: 'ArrowRight', isRightToLeft: false, turnsTo: 3 },
    { key: 'ArrowRight', isRightToLeft: true, turnsTo: 1 },
    { key: 'Home', isRightToLeft: false, turnsTo: 0 },
    { key: 'End', isRightToLeft: false, turnsTo: 4 },
    { key: 'Tab', isRightToLeft: false, turnsTo: null },
  ])(
    '$key goes to card $turnsTo (right to left: $isRightToLeft)',
    function followsKey({ key, isRightToLeft, turnsTo }) {
      const card = readKeyedCard({
        key,
        cardNumber: 2,
        cardCount,
        isRightToLeft,
      })

      expect(card).toBe(turnsTo)
    },
  )

  test('the last card has no card after it', function stopsAtEnd() {
    const card = readKeyedCard({
      key: 'ArrowRight',
      cardNumber: 4,
      cardCount,
      isRightToLeft: false,
    })

    expect(card).toBe(4)
  })
}

describe('deep carousel', describeDeepCarousel)
