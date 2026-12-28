import { describe, expect, test } from 'vitest'

import {
  findOpenParts,
  fitName,
  placeInside,
  placeParts,
  readPartAmount,
  seeThroughView,
  type TreemapPart,
} from './treemap-areas'

const room = { left: 0, top: 0, width: 300, height: 200 }

const spending: readonly TreemapPart[] = [
  { name: 'Fun', amount: 100 },
  {
    name: 'Home',
    parts: [
      { name: 'Rent', amount: 900 },
      { name: 'Power', amount: 100 },
    ],
  },
  { name: 'Food', amount: 500 },
  { name: 'Gifts', amount: 0 },
]

const placedParts = placeParts(spending, room)

describe('areas', function describeAreas() {
  test('a part is as large as its share', function hasRightArea() {
    for (const { share, box } of placedParts) {
      expect(box.width * box.height).toBeCloseTo(share * 300 * 200)
    }
  })

  test('together they fill the room, and nothing overlaps', function fillsRoom() {
    let area = 0

    for (const { box } of placedParts) {
      area += box.width * box.height

      expect(box.left + box.width).toBeLessThanOrEqual(300.001)
      expect(box.top + box.height).toBeLessThanOrEqual(200.001)
    }

    expect(area).toBeCloseTo(300 * 200)
  })

  test('the largest part comes first, and nothing has no area', function sortsParts() {
    const names = placedParts.map(function readName({ part }) {
      return part.name
    })

    expect(names).toEqual(['Home', 'Food', 'Fun'])
  })

  test('a part without an amount is as large as what is inside', function addsUp() {
    const home = placedParts[0]?.part

    expect(home?.amount).toBeUndefined()
    expect(readPartAmount(home ?? { name: 'Missing' })).toBe(1000)
  })

  test('equal parts are close to squares, not strips', function drawsSquares() {
    const letters = ['a', 'b', 'c', 'd', 'e', 'f']
    const equalParts = letters.map(function createPart(name) {
      return { name, amount: 1 }
    })

    for (const { box } of placeParts(equalParts, room)) {
      expect(box.width / box.height).toBeCloseTo(1)
    }
  })

  test('nothing to show has no areas', function staysEmpty() {
    expect(placeParts([], room)).toEqual([])
    expect(placeParts([{ name: 'Gifts', amount: 0 }], room)).toEqual([])
  })
})

describe('one level deeper', function describeDeeper() {
  test('the way ends where a part has nothing inside', function stopsAtEnd() {
    const names = findOpenParts(spending, ['Home', 'Rent']).map(
      function readName({ name }) {
        return name
      },
    )

    expect(names).toEqual(['Home'])
    expect(findOpenParts(spending, ['Car', 'Fuel'])).toEqual([])
  })

  test('the small picture in a part becomes the whole picture', function keepsPlace() {
    const outer = { left: 40, top: 20, width: 150, height: 50 }
    const inner = { left: 100, top: 50, width: 60, height: 100 }
    const onTheMap = placeInside(inner, outer, room)
    const opened = seeThroughView(onTheMap, outer, room)

    expect(opened.left).toBeCloseTo(inner.left)
    expect(opened.top).toBeCloseTo(inner.top)
    expect(opened.width).toBeCloseTo(inner.width)
    expect(opened.height).toBeCloseTo(inner.height)
  })
})

describe('names', function describeNames() {
  const amount = '€100'

  test('a name is written only where all of it fits', function fitsName() {
    const wide = { left: 0, top: 0, width: 120, height: 60 }

    expect(fitName({ name: 'Groceries', amount, box: wide })).toBe(
      'nameAndAmount',
    )
    expect(
      fitName({ name: 'Groceries', amount, box: { ...wide, width: 60 } }),
    ).toBe('none')
  })

  test('a low area keeps the name and drops the amount', function dropsAmount() {
    const low = { left: 0, top: 0, width: 120, height: 40 }

    expect(fitName({ name: 'Food', amount, box: low })).toBe('name')
  })
})
