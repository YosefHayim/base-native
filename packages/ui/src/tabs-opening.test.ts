import { describe, expect, test } from 'vitest'

import { drawLineOverTab, drawOpenTab, placeMarker } from './tabs-opening'

const row = { width: 300, height: 36 }
const column = { width: 120, height: 200 }

const openTab = {
  start: 100,
  end: 180,
  top: 4,
  base: 36,
  corner: 6,
  list: row,
  pageSide: 'below',
} as const

describe('the open tab', function describeOpenTab() {
  test('stands with both feet on the edge where the page starts', function standsOnPage() {
    const path = drawOpenTab(openTab)

    expect(path.startsWith('M94 36 ')).toBe(true)
    expect(path.endsWith('186 36Z')).toBe(true)
  })

  test('at the end of the list its foot never leaves the list', function staysInside() {
    const lastTab = { ...openTab, start: 216, end: 296 }
    const path = drawOpenTab(lastTab)

    expect(path.endsWith('300 36Z')).toBe(true)
  })

  test('in a column it opens to the right, and to the left when reading starts at the right', function opensToThePage() {
    const tabInColumn = { ...openTab, base: 120, list: column }
    const toTheRight = drawOpenTab({ ...tabInColumn, pageSide: 'right' })
    const toTheLeft = drawOpenTab({ ...tabInColumn, pageSide: 'left' })

    expect(toTheRight.startsWith('M120 94 ')).toBe(true)
    expect(toTheLeft.startsWith('M0 94 ')).toBe(true)
  })
})

describe('the line over the open tab', function describeLine() {
  test('runs along the whole list without a gap', function runsAlong() {
    const path = drawLineOverTab(openTab)

    expect(path.startsWith('M0 36 L94 36 ')).toBe(true)
    expect(path.endsWith(' L300 36')).toBe(true)
    expect(path.split('M')).toHaveLength(2)
  })
})

describe('the marker beside the page', function describeMarker() {
  const underline = { start: 40, length: 36, depth: 118, thickness: 2 }

  test('stands on the right, and on the left when reading starts at the right', function changesSide() {
    expect(placeMarker(underline, column, 'right').left).toBe(118)
    expect(placeMarker(underline, column, 'left').left).toBe(0)
  })
})
