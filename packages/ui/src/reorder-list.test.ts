import { describe, expect, test } from 'vitest'

import {
  measureTops,
  measureTotalHeight,
  moveItem,
  pickLandingIndex,
  pickScrollStep,
  pickScrollToShow,
  type ReorderListItem,
  stepIndex,
} from './reorder-list-rules'

const stops: readonly ReorderListItem[] = [
  { id: 'load', label: 'Load the van', disabled: true },
  { id: 'hotel', label: 'Harbour Hotel' },
  { id: 'cafe', label: 'Café Aurora' },
  { id: 'lunch', label: 'Lunch', disabled: true },
  { id: 'deli', label: 'Corner Deli' },
]

const heights = new Map([
  ['load', 50],
  ['hotel', 50],
  ['cafe', 150],
  ['lunch', 50],
  ['deli', 50],
])

function readIds(items: readonly ReorderListItem[]) {
  return items.map(function readId(item) {
    return item.id
  })
}

describe('moving a row', function describeMoving() {
  test('fixed rows stay in their place while others pass them', function passesFixedRows() {
    const nextStops = moveItem({ items: stops, id: 'hotel', toIndex: 4 })

    expect(readIds(nextStops)).toEqual([
      'load',
      'cafe',
      'deli',
      'lunch',
      'hotel',
    ])
  })

  test('a row sent to a fixed place lands on the nearest free one', function landsBesideFixedRow() {
    const nextStops = moveItem({ items: stops, id: 'deli', toIndex: 0 })

    expect(readIds(nextStops)).toEqual([
      'load',
      'deli',
      'hotel',
      'lunch',
      'cafe',
    ])
  })

  test('a fixed row and a row that is gone change nothing', function changesNothing() {
    const afterFixedRow = moveItem({ items: stops, id: 'load', toIndex: 4 })
    const afterLostRow = moveItem({ items: stops, id: 'bank', toIndex: 1 })

    expect(readIds(afterFixedRow)).toEqual(readIds(stops))
    expect(readIds(afterLostRow)).toEqual(readIds(stops))
  })

  test('the arrow keys skip fixed rows and stop at both ends', function skipsFixedRows() {
    expect(stepIndex(stops, 2, 'down')).toBe(4)
    expect(stepIndex(stops, 4, 'up')).toBe(2)
    expect(stepIndex(stops, 1, 'up')).toBe(1)
    expect(stepIndex(stops, 4, 'down')).toBe(4)
  })
})

describe('places on the screen', function describePlaces() {
  test('each row starts one gap under the one before it', function stacksRows() {
    const tops = measureTops(stops, heights)

    expect([...tops.values()]).toEqual([0, 58, 116, 274, 332])
    expect(measureTotalHeight(stops, heights)).toBe(382)
    expect(measureTotalHeight([], heights)).toBe(0)
  })

  test('a row takes the next place once it has passed half of a tall row', function passesTallRow() {
    const freeStops = [
      { id: 'hotel', label: 'Harbour Hotel' },
      { id: 'cafe', label: 'Café Aurora' },
    ]

    const beforeHalf = pickLandingIndex({
      items: freeStops,
      id: 'hotel',
      carriedTop: 78,
      heights,
    })

    const afterHalf = pickLandingIndex({
      items: freeStops,
      id: 'hotel',
      carriedTop: 80,
      heights,
    })

    expect(beforeHalf).toBe(0)
    expect(afterHalf).toBe(1)
  })
})

describe('scrolling a long list', function describeScrolling() {
  test('it scrolls faster the nearer the row is to the edge', function scrollsFaster() {
    const nearStep = pickScrollStep({
      spaceAbove: 200,
      spaceBelow: 40,
      movedDown: 30,
    })

    const edgeStep = pickScrollStep({
      spaceAbove: 200,
      spaceBelow: 0,
      movedDown: 30,
    })

    expect(nearStep).toBeGreaterThan(0)
    expect(edgeStep).toBeGreaterThan(nearStep)
  })

  test('a row picked up beside an edge waits until it moves that way', function waitsForMove() {
    const edges = { spaceAbove: 0, spaceBelow: 200 }

    expect(pickScrollStep({ ...edges, movedDown: 0 })).toBe(0)
    expect(pickScrollStep({ ...edges, movedDown: 12 })).toBe(0)
    expect(pickScrollStep({ ...edges, movedDown: -12 })).toBeLessThan(0)
  })

  test('a row moved with the keys is always scrolled into view', function showsRow() {
    const list = { height: 50, scrolledBy: 100, windowHeight: 200 }

    expect(pickScrollToShow({ ...list, top: 40 })).toBe(40)
    expect(pickScrollToShow({ ...list, top: 290 })).toBe(140)
    expect(pickScrollToShow({ ...list, top: 180 })).toBe(100)
  })
})
