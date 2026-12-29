import { describe, expect, test } from 'vitest'

import {
  isPutBack,
  measureWallet,
  placeClosedCard,
  placeOpenCard,
  readPull,
  TOP_ROOM,
} from './card-wallet-layout'

const CARD_HEIGHT = 176
const NO_CARD = -1

function listCardIndexes(cardCount: number) {
  return [...Array(cardCount).keys()]
}

function listClosedTops(cardCount: number) {
  return listCardIndexes(cardCount).map(function readTop(cardIndex) {
    const place = placeClosedCard({
      cardIndex,
      raisedIndex: NO_CARD,
      cardCount,
      cardHeight: CARD_HEIGHT,
    })

    return place.top
  })
}

function listFoldedTops(cardCount: number, raisedIndex: number) {
  const foldedIndexes = listCardIndexes(cardCount).filter(
    function isFolded(cardIndex) {
      return cardIndex != raisedIndex
    },
  )

  return foldedIndexes.map(function readTop(cardIndex) {
    const place = placeOpenCard({
      cardIndex,
      raisedIndex,
      cardCount,
      cardHeight: CARD_HEIGHT,
    })

    return place.top
  })
}

describe('the closed wallet', function describeClosed() {
  test('every card shows an equal strip, down to the pocket', function showsStrips() {
    const { strip, pocketTop } = measureWallet({
      cardCount: 4,
      cardHeight: CARD_HEIGHT,
    })
    const tops = [...listClosedTops(4), pocketTop]

    for (const [position, top] of tops.slice(1).entries()) {
      expect(top - (tops[position] ?? 0)).toBeCloseTo(strip)
    }
  })

  test('many cards make the wallet higher, so each name still shows', function growsForMany() {
    const { strip } = measureWallet({ cardCount: 20, cardHeight: CARD_HEIGHT })

    expect(strip).toBe(42)
  })

  test('a card further back is a little smaller', function shrinksByDepth() {
    const wallet = { cardCount: 4, cardHeight: CARD_HEIGHT }
    const back = placeClosedCard({ ...wallet, cardIndex: 0, raisedIndex: -1 })
    const front = placeClosedCard({ ...wallet, cardIndex: 3, raisedIndex: -1 })

    expect(front.scale).toBe(1)
    expect(back.scale).toBeLessThan(front.scale)
  })
})

describe('the wallet with a card out', function describeOpen() {
  test('nothing covers the card that is out', function showsWholeCard() {
    for (const cardCount of [2, 4, 7, 20]) {
      const [highestFoldedTop = 0] = listFoldedTops(cardCount, 1)

      expect(highestFoldedTop).toBeGreaterThan(TOP_ROOM + CARD_HEIGHT)
    }
  })

  test('every card has a way up, also the one at the back', function movesUp() {
    for (const closedTop of listClosedTops(4)) {
      expect(closedTop).toBeGreaterThan(TOP_ROOM)
    }
  })

  test('the others keep their order and still show above the pocket', function keepsOrder() {
    const { pocketTop } = measureWallet({
      cardCount: 5,
      cardHeight: CARD_HEIGHT,
    })
    const foldedTops = listFoldedTops(5, 2)

    expect(foldedTops).toEqual([
      pocketTop - 38,
      pocketTop - 27,
      pocketTop - 16,
      pocketTop - 5,
    ])
  })
})

describe('pulling a card down', function describePulling() {
  test('the card stays under the finger, and holds when pushed up', function followsFinger() {
    expect(readPull(80)).toBe(80)
    expect(readPull(-10)).toBe(-2)
    expect(readPull(-400)).toBe(-6)
  })

  test('a long pull or a quick flick puts it back', function putsBack() {
    expect(isPutBack({ movedDown: 56, milliseconds: 2000 })).toBe(true)
    expect(isPutBack({ movedDown: 30, milliseconds: 40 })).toBe(true)
  })

  test('a short slow pull or a shaky press leaves it out', function staysOut() {
    expect(isPutBack({ movedDown: 40, milliseconds: 600 })).toBe(false)
    expect(isPutBack({ movedDown: 10, milliseconds: 5 })).toBe(false)
    expect(isPutBack({ movedDown: -90, milliseconds: 40 })).toBe(false)
  })
})
