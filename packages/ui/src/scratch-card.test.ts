import { describe, expect, test } from 'vitest'

import {
  findScratchedCells,
  measureDistanceToLine,
  pickCoinWidth,
  placeOnFoil,
  readScratchedShare,
} from './scratch-card-grid'

const cardSize = { width: 240, height: 120 }

function scratchShare(from: number, to: number, coinWidth: number) {
  const scratchedCells = findScratchedCells({
    from: { x: from, y: 60 },
    to: { x: to, y: 60 },
    cardSize,
    coinWidth,
  })

  return readScratchedShare(scratchedCells.length)
}

describe('how much is scratched', function describeShare() {
  test('a stroke along the middle clears the width of the coin', function clearsStroke() {
    expect(scratchShare(0, 240, 40)).toBeCloseTo(40 / 120)
  })

  test('a stroke over half the width clears half as much', function clearsHalf() {
    expect(scratchShare(0, 120, 10)).toBeCloseTo(
      scratchShare(0, 240, 10) / 2,
      1,
    )
  })

  test('a fast stroke leaves no gap between its two ends', function leavesNoGap() {
    expect(scratchShare(0, 240, 40)).toBe(scratchShare(240, 0, 40))
    expect(scratchShare(0, 240, 40)).toBeGreaterThan(scratchShare(0, 0, 40) * 4)
  })

  test('a coin as large as the card clears everything', function clearsAll() {
    expect(scratchShare(0, 240, 400)).toBe(1)
  })
})

describe('the distance to a stroke', function describeDistance() {
  const strokeStart = { x: 0, y: 0 }
  const strokeEnd = { x: 10, y: 0 }

  test('beside the stroke it is measured straight across', function measuresAcross() {
    expect(measureDistanceToLine({ x: 5, y: 4 }, strokeStart, strokeEnd)).toBe(
      4,
    )
  })

  test('past the end it is measured from the end', function measuresFromEnd() {
    expect(measureDistanceToLine({ x: 13, y: 4 }, strokeStart, strokeEnd)).toBe(
      5,
    )
    expect(measureDistanceToLine({ x: -3, y: 4 }, strokeStart, strokeEnd)).toBe(
      5,
    )
  })

  test('a tap without movement is measured from its point', function measuresTap() {
    expect(
      measureDistanceToLine({ x: 3, y: 4 }, strokeStart, strokeStart),
    ).toBe(5)
  })
})

describe('the place on the foil', function describePlace() {
  test('the middle of every card is the middle of the foil', function keepsMiddle() {
    expect(placeOnFoil({ x: 120, y: 60 }, cardSize)).toEqual({ x: 320, y: 200 })
  })

  test('on a small card the foil keeps its size', function keepsSize() {
    expect(placeOnFoil({ x: 0, y: 0 }, cardSize)).toEqual({ x: 200, y: 140 })
  })

  test('on a card wider than the foil the foil grows with it', function growsFoil() {
    const wideCard = { width: 1280, height: 200 }

    expect(placeOnFoil({ x: 0, y: 100 }, wideCard)).toEqual({ x: 0, y: 200 })
  })
})

test('the coin follows the height of the card, within limits', function picksCoin() {
  expect(pickCoinWidth({ width: 300, height: 200 })).toBe(48)
  expect(pickCoinWidth({ width: 300, height: 60 })).toBe(28)
  expect(pickCoinWidth({ width: 300, height: 900 })).toBe(56)
})
