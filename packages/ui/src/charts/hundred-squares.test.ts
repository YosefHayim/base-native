import { describe, expect, test } from 'vitest'

import { writeExactShare } from './chart-share'
import {
  countParts,
  findPartOfSquare,
  findSquareAt,
  type SquaresPart,
  shareSquares,
} from './hundred-squares-rules'

function writeOthers(count: number) {
  return `${count} others`
}

function countAll(parts: readonly SquaresPart[], mostParts = 5) {
  return countParts({ parts, mostParts, writeOthers })
}

function sum(amounts: readonly number[]): number {
  let total = 0

  for (const amount of amounts) {
    total += amount
  }

  return total
}

describe('sharing the squares', function describeSharing() {
  test('three equal parts still fill all hundred squares', function sharesThirds() {
    expect(shareSquares([7, 7, 7])).toEqual([34, 33, 33])
  })

  test.each([
    [[1, 1, 1, 1, 1, 1, 1]],
    [[0.1, 0.2, 0.3]],
    [[999999999, 1]],
    [[5.5, 4.5, 3.5, 2.5, 1.5, 0.5]],
    [[1e15, 3, 1e15]],
    [[12.5, 12.5, 75]],
  ])('%j adds up to exactly 100', function addsUp(amounts) {
    expect(sum(shareSquares(amounts))).toBe(100)
  })

  test('the square that is left goes to the largest rest', function rewardsRest() {
    // Exactly 50.2, 30.7 and 19.1 squares.
    expect(shareSquares([502, 307, 191])).toEqual([50, 31, 19])
  })

  test('between equal rests the larger amount gets the square', function prefersLarger() {
    // Exactly 12.5, 12.5 and 75 squares, then 0.5, 25.5 and 74.
    expect(shareSquares([125, 125, 750])).toEqual([13, 12, 75])
    expect(shareSquares([5, 255, 740])).toEqual([0, 26, 74])
  })

  test('nobody gets more than one square away from the exact share', function staysFair() {
    const amounts = [17, 4, 9, 23, 1, 38, 6]
    const total = sum(amounts)

    for (const [index, squares] of shareSquares(amounts).entries()) {
      const exactSquares = ((amounts[index] ?? 0) / total) * 100

      expect(Math.abs(squares - exactSquares)).toBeLessThan(1)
    }
  })

  test('one part alone has all the squares', function takesAll() {
    expect(shareSquares([3])).toEqual([100])
  })

  test('zeros share nothing', function sharesNothing() {
    expect(shareSquares([0, 0])).toEqual([0, 0])
    expect(shareSquares([])).toEqual([])
  })
})

describe('honest parts', function describeHonesty() {
  test('a tiny part has no square, but keeps its name and its share', function keepsTiny() {
    const [, tinyPart] = countAll([
      { name: 'Card', amount: 99990 },
      { name: 'Cheque', amount: 10 },
    ])

    expect(tinyPart?.squares).toBe(0)
    expect(writeExactShare(tinyPart?.share ?? 0, 'en')).toBe('<0.1%')
  })

  test('an amount below zero is no part of the whole', function leavesOut() {
    const parts = countAll([
      { name: 'Sales', amount: 80 },
      { name: 'Returns', amount: -20 },
      { name: 'Repairs', amount: 20 },
    ])

    expect(parts).toMatchObject([
      { name: 'Sales', squares: 80 },
      { name: 'Repairs', squares: 20 },
      { name: 'Returns', squares: 0, share: null, amount: -20 },
    ])
  })

  test('a part without a number keeps its name, and the others stay right', function keepsUnknown() {
    const parts = countAll([
      { name: 'Repairs', amount: Number.NaN },
      { name: 'Sales', amount: 75 },
      { name: 'Rent', amount: 25 },
    ])

    expect(parts).toMatchObject([
      { name: 'Sales', squares: 75, share: 0.75 },
      { name: 'Rent', squares: 25, share: 0.25 },
      { name: 'Repairs', squares: 0, share: null },
    ])
  })

  test('joined amounts have no more decimals than the parts', function cleansSum() {
    const parts = countAll(
      [
        { name: 'Tea', amount: 0.1 },
        { name: 'Milk', amount: 0.2 },
        { name: 'Coffee', amount: 5 },
      ],
      2,
    )

    expect(parts.at(-1)?.amount).toBe(0.3)
  })

  test('the smallest of many are one part, and their names are kept', function joins() {
    const parts = countAll(
      [
        { name: 'Tea', amount: 5 },
        { name: 'Coffee', amount: 60 },
        { name: 'Milk', amount: 5 },
        { name: 'Water', amount: 30 },
      ],
      3,
    )

    expect(parts).toMatchObject([
      { name: 'Coffee', squares: 60 },
      { name: 'Water', squares: 30 },
      { name: '2 others', squares: 10, joinedNames: ['Tea', 'Milk'] },
    ])
  })
})

describe('written shares', function describeShares() {
  test('almost everything is not everything', function writesAlmost() {
    expect(writeExactShare(0.9999, 'en')).toBe('>99.9%')
    expect(writeExactShare(1, 'en')).toBe('100%')
  })

  test('nothing is nothing, and a third keeps its decimal', function writesPlain() {
    expect(writeExactShare(0, 'en')).toBe('0%')
    expect(writeExactShare(1 / 3, 'en')).toBe('33.3%')
  })
})

describe('reading by touch', function describeTouch() {
  const parts = countAll([
    { name: 'Coffee', amount: 60 },
    { name: 'Water', amount: 40 },
  ])

  test('a finger finds the part of the square under it', function findsPart() {
    const lastOfCoffee = findSquareAt({ x: 195, y: 119 }, 200)
    const firstOfWater = findSquareAt({ x: 5, y: 121 }, 200)

    expect(findPartOfSquare(parts, lastOfCoffee)?.name).toBe('Coffee')
    expect(findPartOfSquare(parts, firstOfWater)?.name).toBe('Water')
  })

  test('a finger at the very edge is still on the last square', function staysInside() {
    expect(findSquareAt({ x: 200, y: 200 }, 200)).toBe(99)
  })
})
