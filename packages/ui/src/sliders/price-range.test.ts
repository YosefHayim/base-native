import { describe, expect, test } from 'vitest'

import {
  countInRange,
  decidePart,
  moveRange,
  pickGrabbedPart,
  placeTypedPrice,
  readActionSteps,
  readNextPrice,
  readTypedPrice,
  settleRange,
} from './price-range-rules'

const scale = { min: 40, max: 440, step: 10 }

describe('which part a finger takes', function describeGrabbing() {
  test('takes the handle that is near', function takeNearHandle() {
    const handles = { lowestPlace: 50, highestPlace: 200, reach: 22 }

    expect(pickGrabbedPart({ ...handles, place: 60 })).toBe('lowest')
    expect(pickGrabbedPart({ ...handles, place: 215 })).toBe('highest')
  })

  test('takes both handles when the finger lands between them', function takeBoth() {
    const place = { place: 120, lowestPlace: 50, highestPlace: 200, reach: 22 }

    expect(pickGrabbedPart(place)).toBe('both')
  })

  test('brings the nearest handle when the finger lands outside', function bringNearest() {
    const handles = { lowestPlace: 100, highestPlace: 200, reach: 22 }

    expect(pickGrabbedPart({ ...handles, place: 10 })).toBe('lowest')
    expect(pickGrabbedPart({ ...handles, place: 290 })).toBe('highest')
  })

  test('lets the direction decide when the handles touch', function decideByDirection() {
    const place = { place: 192, lowestPlace: 190, highestPlace: 200, reach: 22 }
    const part = pickGrabbedPart(place)

    expect(part).toBe('undecided')
    expect(decidePart(part, -0.1)).toBe('lowest')
    expect(decidePart(part, 0.1)).toBe('highest')
  })
})

describe('moving the prices', function describeMoving() {
  test('stops one step before the other price', function stopBeforeOther() {
    const lowestGrab = { part: 'lowest', range: [100, 200] } as const
    const highestGrab = { part: 'highest', range: [100, 200] } as const

    expect(moveRange(lowestGrab, 300, scale)).toEqual([190, 200])
    expect(moveRange(highestGrab, -300, scale)).toEqual([100, 110])
  })

  test('settles on the nearest step', function settleOnStep() {
    const grab = { part: 'lowest', range: [100, 200] } as const

    expect(settleRange(grab, 26, scale)).toEqual([130, 200])
  })

  test('one step back from the highest price skips no step', function stepsBack() {
    const short = { min: 0, max: 10, step: 3 }

    expect(readNextPrice(10, -1, short)).toBe(9)
    expect(readNextPrice(9, 1, short)).toBe(10)
    expect(readNextPrice(9, -1, short)).toBe(6)
    expect(readNextPrice(3, 2, short)).toBe(9)
  })

  test('steps that stop short still reach the highest price', function reachesTheEnd() {
    const short = { min: 0, max: 10, step: 3 }
    const grab = { part: 'highest', range: [0, 9] } as const

    expect(settleRange(grab, 1, short)).toEqual([0, 10])
  })

  test('keeps the distance when both prices move together', function keepDistance() {
    const grab = { part: 'both', range: [100, 200] } as const

    expect(settleRange(grab, 48, scale)).toEqual([150, 250])
    expect(settleRange(grab, 900, scale)).toEqual([340, 440])
    expect(settleRange(grab, -900, scale)).toEqual([40, 140])
  })
})

describe('typed prices', function describeTyping() {
  test('keeps exactly what was typed, inside the limits', function keepTyped() {
    const lowest = { handle: 'lowest', price: 123 } as const
    const tooHigh = { handle: 'highest', price: 9000 } as const

    expect(placeTypedPrice([100, 200], lowest, scale)).toEqual([123, 200])
    expect(placeTypedPrice([100, 200], tooHigh, scale)).toEqual([100, 440])
  })

  test('moves the other price away when they would cross', function pushOther() {
    const lowest = { handle: 'lowest', price: 300 } as const
    const highest = { handle: 'highest', price: 60 } as const

    expect(placeTypedPrice([100, 200], lowest, scale)).toEqual([300, 310])
    expect(placeTypedPrice([100, 200], highest, scale)).toEqual([50, 60])
  })

  test('reads a price with a currency, thousands and decimals', function readPrices() {
    expect(readTypedPrice('€1,200')).toBe(1200)
    expect(readTypedPrice('1.200 €')).toBe(1200)
    expect(readTypedPrice('12,50')).toBe(12.5)
    expect(readTypedPrice('$1,200.75')).toBe(1200.75)
  })

  test('reads nothing from words', function readWords() {
    expect(readTypedPrice('cheap')).toBeNull()
  })
})

describe('how many are in the range', function describeCounting() {
  test('adds up the bars inside, and a part of a bar that is cut', function addBars() {
    const limits = { min: 0, max: 40 }

    expect(countInRange([4, 10, 20, 2], [10, 30], limits)).toBe(30)
    expect(countInRange([4, 10, 20, 2], [5, 30], limits)).toBe(32)
  })
})

test('a switched-off price range ignores a screen reader', function staysStill() {
  expect(readActionSteps('increment', true)).toBe(0)
  expect(readActionSteps('decrement', true)).toBe(0)
})

test('a screen reader moves a price one step', function movesOneStep() {
  expect(readActionSteps('increment', false)).toBe(1)
  expect(readActionSteps('decrement', false)).toBe(-1)
  expect(readActionSteps('activate', false)).toBe(0)
})
