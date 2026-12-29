import { describe, expect, test } from 'vitest'

import { isOnScreen, placeCard, splitQuote } from './source-peek-rules'

const phone = { width: 375, height: 700 }
const desktop = { width: 1200, height: 800 }

function numberAt(left: number, top: number) {
  return { left, top, width: 16, height: 16 }
}

describe('where the card opens', function describePlace() {
  test('it opens under the number, with its middle on it', function under() {
    const card = placeCard({
      chip: numberAt(592, 100),
      cardHeight: 200,
      screen: desktop,
    })

    expect(card).toEqual({ left: 440, top: 124, width: 320, height: 200 })
  })

  test('a number near the bottom opens its card above', function above() {
    const card = placeCard({
      chip: numberAt(592, 700),
      cardHeight: 200,
      screen: desktop,
    })

    expect(card.top).toBe(492)
  })

  test('with room on neither side it takes the larger one and stays on screen', function neitherSide() {
    const lowNumber = placeCard({
      chip: numberAt(180, 400),
      cardHeight: 500,
      screen: phone,
    })

    const highNumber = placeCard({
      chip: numberAt(180, 250),
      cardHeight: 500,
      screen: phone,
    })

    expect(lowNumber.top).toBe(12)
    expect(highNumber.top).toBe(188)
  })

  test('a number at either edge keeps the whole card on a phone', function edges() {
    const atStart = placeCard({
      chip: numberAt(4, 100),
      cardHeight: 200,
      screen: phone,
    })

    const atEnd = placeCard({
      chip: numberAt(355, 100),
      cardHeight: 200,
      screen: phone,
    })

    expect(atStart.left).toBe(12)
    expect(atEnd.left + atEnd.width).toBe(363)
  })

  test('a very narrow phone gets a narrower card', function narrow() {
    const card = placeCard({
      chip: numberAt(100, 100),
      cardHeight: 200,
      screen: { width: 300, height: 600 },
    })

    expect(card.width).toBe(276)
    expect(card.left).toBe(12)
  })
})

describe('a number that is scrolled away', function describeScrolling() {
  test('it counts as gone only when none of it is seen', function gone() {
    expect(isOnScreen(numberAt(50, -15), phone)).toBe(true)
    expect(isOnScreen(numberAt(50, -16), phone)).toBe(false)
    expect(isOnScreen(numberAt(50, 699), phone)).toBe(true)
    expect(isOnScreen(numberAt(50, 700), phone)).toBe(false)
  })
})

describe('the marked words of a quote', function describeQuote() {
  test('they are cut out where they stand', function cutOut() {
    expect(splitQuote('They slept less that night.', 'slept less')).toEqual({
      before: 'They ',
      marked: 'slept less',
      after: ' that night.',
    })
  })

  test('words that are not in the quote mark nothing', function notThere() {
    const wholeQuote = { before: 'They slept.', marked: '', after: '' }

    expect(splitQuote('They slept.', 'woke')).toEqual(wholeQuote)
    expect(splitQuote('They slept.', undefined)).toEqual(wholeQuote)
  })
})
