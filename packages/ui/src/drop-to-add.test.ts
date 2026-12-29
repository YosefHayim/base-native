import { describe, expect, test } from 'vitest'

import {
  findGapIndex,
  findGapTop,
  findLandingIndex,
  insertItem,
  pickGapHeight,
  stackRows,
  stepGap,
} from './drop-to-add-rules'

const threeRows = stackRows([50, 50, 50])

const plus = {
  rowPlaces: threeRows,
  gapHeight: 50,
  middleX: 150,
  middleY: 0,
  movedBy: 120,
  listWidth: 300,
}

describe('dragging the plus', () => {
  test('the new row lands at the place closest to the plus', () => {
    expect(findGapIndex({ ...plus, middleY: 10 })).toBe(0)
    expect(findGapIndex({ ...plus, middleY: 85 })).toBe(1)
    expect(findGapIndex({ ...plus, middleY: 140 })).toBe(2)
  })

  test('below the last row it lands at the end', () => {
    expect(findGapIndex({ ...plus, middleY: 210 })).toBe(3)
  })

  test('put back where it rests, it adds nothing', () => {
    expect(findGapIndex({ ...plus, middleY: 200, movedBy: 12 })).toBeNull()
  })

  test('let go far from the list, it adds nothing', () => {
    expect(findGapIndex({ ...plus, middleY: 400 })).toBeNull()
    expect(findGapIndex({ ...plus, middleY: -120 })).toBeNull()
    expect(findGapIndex({ ...plus, middleX: 420 })).toBeNull()
  })

  test('an empty list takes the first row', () => {
    expect(findGapIndex({ ...plus, rowPlaces: [], middleY: 20 })).toBe(0)
  })
})

describe('the new row', () => {
  test('it stands exactly in the gap, and the others keep their order', () => {
    expect(insertItem(['bread', 'oil'], 1, 'pears')).toEqual([
      'bread',
      'pears',
      'oil',
    ])
    expect(insertItem(['bread', 'oil'], 2, 'pears')).toEqual([
      'bread',
      'oil',
      'pears',
    ])
  })
})

describe('the arrow keys', () => {
  test('they reach every place and stop at both ends', () => {
    expect(stepGap({ gapIndex: 3, rowCount: 3, direction: 'up' })).toBe(2)
    expect(stepGap({ gapIndex: 0, rowCount: 3, direction: 'up' })).toBe(0)
    expect(stepGap({ gapIndex: 2, rowCount: 3, direction: 'down' })).toBe(3)
    expect(stepGap({ gapIndex: 3, rowCount: 3, direction: 'down' })).toBe(3)
  })
})

describe('rows that change while the plus sinks into its gap', () => {
  const abovePears = { index: 1, rowBelowId: 'pears' }

  test('the new row still goes above the row it was dropped above', () => {
    const withTea = [{ id: 'tea' }, { id: 'bread' }, { id: 'pears' }]

    expect(findLandingIndex(withTea, abovePears)).toBe(2)
  })

  test('dropped at the end, it goes after the last row there is now', () => {
    const rows = [{ id: 'bread' }, { id: 'pears' }, { id: 'oil' }]

    expect(findLandingIndex(rows, { index: 1, rowBelowId: null })).toBe(3)
  })

  test('when the row below is gone, it keeps a place that exists', () => {
    expect(findLandingIndex([{ id: 'bread' }], abovePears)).toBe(1)
    expect(findLandingIndex([], abovePears)).toBe(0)
  })
})

describe('the gap that opens', () => {
  test('it starts where the row below it stood', () => {
    expect(findGapTop(threeRows, 1)).toBe(58)
    expect(findGapTop(threeRows, 3)).toBe(174)
    expect(findGapTop([], 0)).toBe(0)
  })

  test('one very long row does not make the gap huge', () => {
    const withLongRow = [...threeRows, { top: 174, height: 400 }]

    expect(pickGapHeight(withLongRow)).toBe(50)
  })
})
