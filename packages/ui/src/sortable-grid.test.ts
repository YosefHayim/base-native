import { expect, test } from 'vitest'

import {
  countRows,
  findLandingIndex,
  type GridDirection,
  pickCellAt,
  placeCells,
  stepInGrid,
} from './sortable-grid-rules'

const PHOTOS = ['lake', 'hut', 'boat', 'stars', 'road', 'pines'].map(
  function createPhoto(name) {
    return { id: name, label: name }
  },
)

const FIXED_COVER = PHOTOS.map(function fixFirst(photo, index) {
  return { ...photo, disabled: index == 0 }
})

const EVEN = placeCells({ count: 6, columns: 3, cover: 'badge' })
const WITH_COVER = placeCells({ count: 6, columns: 3, cover: 'large' })

test('photos fill the rows in the order of reading', function fillsRows() {
  expect(EVEN[2]).toEqual({ column: 2, row: 0, span: 1 })
  expect(EVEN[3]).toEqual({ column: 0, row: 1, span: 1 })
  expect(countRows(EVEN)).toBe(2)
})

test('a large cover takes four places and the others flow around it', function flowsAroundCover() {
  expect(WITH_COVER).toEqual([
    { column: 0, row: 0, span: 2 },
    { column: 2, row: 0, span: 1 },
    { column: 2, row: 1, span: 1 },
    { column: 0, row: 2, span: 1 },
    { column: 1, row: 2, span: 1 },
    { column: 2, row: 2, span: 1 },
  ])

  expect(countRows(WITH_COVER)).toBe(3)
})

test('a cover alone still gets its whole height', function keepsCoverHeight() {
  const alone = placeCells({ count: 1, columns: 3, cover: 'large' })

  expect(countRows(alone)).toBe(2)
})

test('a single column has no room for a large cover', function staysInColumn() {
  const cells = placeCells({ count: 2, columns: 1, cover: 'large' })

  expect(cells).toEqual([
    { column: 0, row: 0, span: 1 },
    { column: 0, row: 1, span: 1 },
  ])
})

test('a carried photo takes the place under the finger', function takesPlace() {
  const overTheCover = { x: 1.6, y: 1.2 }
  const farBelow = { x: 1.5, y: 9 }

  expect(
    pickCellAt({ cells: WITH_COVER, point: overTheCover, currentIndex: 5 }),
  ).toBe(0)

  expect(
    pickCellAt({ cells: WITH_COVER, point: farBelow, currentIndex: 0 }),
  ).toBe(4)
})

test('a finger between two places changes nothing', function staysBetween() {
  const onTheLine = { x: 1, y: 0.5 }

  expect(pickCellAt({ cells: EVEN, point: onTheLine, currentIndex: 0 })).toBe(0)
  expect(pickCellAt({ cells: EVEN, point: onTheLine, currentIndex: 1 })).toBe(1)
})

test('arrow keys walk the grid the way it looks', function walksGrid() {
  function step(fromIndex: number, direction: GridDirection) {
    return stepInGrid({
      items: PHOTOS,
      cells: WITH_COVER,
      fromIndex,
      direction,
    })
  }

  expect(step(0, 'forward')).toBe(1)
  expect(step(0, 'down')).toBe(3)
  expect(step(4, 'up')).toBe(0)
  expect(step(1, 'down')).toBe(2)
  expect(step(1, 'up')).toBe(1)
  expect(step(5, 'forward')).toBe(5)
})

test('a fixed photo is never pushed out of its place', function keepsFixed() {
  expect(findLandingIndex(FIXED_COVER, 'stars', 0)).toBe(1)

  expect(
    stepInGrid({
      items: FIXED_COVER,
      cells: WITH_COVER,
      fromIndex: 1,
      direction: 'back',
    }),
  ).toBe(1)

  expect(
    stepInGrid({
      items: FIXED_COVER,
      cells: WITH_COVER,
      fromIndex: 4,
      direction: 'up',
    }),
  ).toBe(2)
})
