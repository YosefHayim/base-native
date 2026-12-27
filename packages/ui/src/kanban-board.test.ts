import { describe, expect, test } from 'vitest'

import {
  findSpot,
  isMeasuredAtWidth,
  type KanbanCard,
  type KanbanColumn,
  measurePlaces,
  moveCard,
  pickLandingSpot,
  pickTurn,
  stepSpot,
} from './kanban-board-rules'

const columns: readonly KanbanColumn[] = [
  { id: 'next', label: 'Next' },
  { id: 'doing', label: 'Doing', limit: 2 },
  { id: 'done', label: 'Done' },
]

const cards: readonly KanbanCard[] = [
  { id: 'menu', columnId: 'next', label: 'Menu' },
  { id: 'tiles', columnId: 'next', label: 'Tiles' },
  { id: 'oven', columnId: 'doing', label: 'Oven' },
  { id: 'lamps', columnId: 'doing', label: 'Lamps' },
  { id: 'lease', columnId: 'done', label: 'Lease' },
]

const heights = new Map([
  ['menu', { width: 184, height: 100 }],
  ['tiles', { width: 184, height: 50 }],
  ['oven', { width: 184, height: 50 }],
  ['lamps', { width: 184, height: 50 }],
  ['lease', { width: 184, height: 50 }],
])

const COLUMN_STEP = 200
const board = { columns, cards, heights, columnStep: COLUMN_STEP }

describe('moving a card', function describeMoving() {
  test('it lands between the cards of its new column', function landsBetween() {
    const nextCards = moveCard({
      cards,
      id: 'lease',
      spot: { columnId: 'next', index: 1 },
    })

    expect(findSpot(nextCards, 'menu')?.index).toBe(0)
    expect(findSpot(nextCards, 'lease')).toEqual({
      columnId: 'next',
      index: 1,
    })
    expect(findSpot(nextCards, 'tiles')?.index).toBe(2)
  })

  test('it can become the last one of a column', function landsLast() {
    const nextCards = moveCard({
      cards,
      id: 'menu',
      spot: { columnId: 'done', index: 1 },
    })

    expect(findSpot(nextCards, 'menu')).toEqual({ columnId: 'done', index: 1 })
  })
})

describe('places', function describePlaces() {
  test('a card lies below the real height of the one above', function liesBelow() {
    const places = measurePlaces(board)

    expect(places.get('tiles')?.top).toBe((places.get('menu')?.top ?? 0) + 108)
  })

  test('a longer title pushes the next card down', function makesRoom() {
    const longerTitle = { width: 184, height: 119 }
    const newHeights = new Map(heights).set('menu', longerTitle)
    const oldPlaces = measurePlaces(board)
    const places = measurePlaces({ ...board, heights: newHeights })

    expect(places.get('tiles')?.top).toBe(
      (oldPlaces.get('tiles')?.top ?? 0) + 19,
    )
  })

  test('a height counts only at the width it was taken', function needsWidth() {
    const oneLineInAWideColumn = { width: 232, height: 79 }

    expect(isMeasuredAtWidth(undefined, 218)).toBe(false)
    expect(isMeasuredAtWidth(oneLineInAWideColumn, 218)).toBe(false)
    expect(isMeasuredAtWidth(oneLineInAWideColumn, 232)).toBe(true)
  })
})

describe('a carried card', function describeCarrying() {
  test('goes to the column it hangs over', function picksColumn() {
    const spot = pickLandingSpot({
      ...board,
      id: 'menu',
      carried: { start: 390, top: 400 },
    })

    expect(spot).toEqual({ columnId: 'done', index: 1 })
  })

  test('is refused by a full column', function isRefused() {
    const spot = pickLandingSpot({
      ...board,
      id: 'menu',
      carried: { start: 200, top: 44 },
    })

    expect(spot?.columnId).not.toBe('doing')
  })

  test('may return to its own full column', function mayReturn() {
    const spot = pickLandingSpot({
      ...board,
      id: 'oven',
      carried: { start: 210, top: 200 },
    })

    expect(spot).toEqual({ columnId: 'doing', index: 1 })
  })
})

describe('the arrow keys', function describeKeys() {
  test('step over a full column', function stepsOver() {
    const spot = stepSpot({
      columns,
      cards,
      id: 'tiles',
      spot: { columnId: 'next', index: 1 },
      direction: 'after',
    })

    expect(spot).toEqual({ columnId: 'done', index: 1 })
  })

  test('stop at the last column and the last place', function stopsAtEnd() {
    const spot = { columnId: 'done', index: 0 }
    const step = { columns, cards, id: 'lease', spot }

    expect(stepSpot({ ...step, direction: 'after' })).toEqual(spot)
    expect(stepSpot({ ...step, direction: 'down' })).toEqual(spot)
  })
})

describe('the board on a phone', function describeFollowing() {
  test('turns towards the edge a card is carried to', function turns() {
    const turn = pickTurn({ spaceBefore: 90, spaceAfter: 2, movedAcross: 60 })

    expect(turn).toBe('after')
  })

  test('stands still for a card lifted at the edge', function standsStill() {
    const turn = pickTurn({ spaceBefore: 90, spaceAfter: 2, movedAcross: 0 })

    expect(turn).toBeNull()
  })
})
