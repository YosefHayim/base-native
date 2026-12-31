import { describe, expect, it } from 'vitest'

import { isNearWindow, placeBlocks, readColumnCount } from './masonry-places'

const grid = { columnCount: 2, columnWidth: 100, gap: 10 }
const blocks = [
  { id: 'tall', height: 200 },
  { id: 'short', height: 50 },
  { id: 'next', height: 80 },
]

describe('masonry', function describeMasonry() {
  it('puts each thing where there is most room', function checkRoom() {
    const { places, height } = placeBlocks(blocks, grid)

    expect(places[2]).toEqual({ id: 'next', x: 110, y: 60, height: 80 })
    expect(height).toBe(200)
  })

  it('new things never move the old ones', function checkAppend() {
    const before = placeBlocks(blocks, grid)
    const after = placeBlocks([...blocks, { id: 'new', height: 40 }], grid)

    expect(after.places.slice(0, 3)).toEqual(before.places)
  })

  it('fits as many columns as the least width allows', function checkColumns() {
    const columns = { minWidth: 100 }

    expect(readColumnCount({ columns, width: 320, gap: 10 })).toBe(3)
    expect(readColumnCount({ columns, width: 60, gap: 10 })).toBe(1)
  })

  it('draws only what is within a window of the view', function checkNear() {
    const window = { scrolledBy: 1000, windowHeight: 300 }

    expect(isNearWindow({ id: 'a', x: 0, y: 400, height: 100 }, window)).toBe(
      false,
    )
    expect(isNearWindow({ id: 'b', x: 0, y: 1500, height: 100 }, window)).toBe(
      true,
    )
    expect(isNearWindow({ id: 'c', x: 0, y: 1900, height: 100 }, window)).toBe(
      false,
    )
  })
})
