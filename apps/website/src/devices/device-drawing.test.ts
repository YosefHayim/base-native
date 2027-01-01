import { expect, test } from 'vitest'

import { writeOutline } from './outline'
import { placeRimLines } from './rim-lines'

const phone = { width: 282, height: 596, radius: 47 }

function readPoints(outline: string) {
  return outline
    .slice(1, -1)
    .split('L')
    .map(function readPoint(words) {
      const [x = 0, y = 0] = words.split(' ').map(Number)

      return { x, y }
    })
}

test('the black border is as wide in a corner as on a side', function keepsBorderEven() {
  const outside = readPoints(writeOutline(phone, 0))
  const inside = readPoints(writeOutline(phone, 10))

  for (const [order, point] of outside.entries()) {
    const partner = inside[order] ?? { x: 0, y: 0 }
    const distance = Math.hypot(point.x - partner.x, point.y - partner.y)

    expect(distance).toBeCloseTo(10, 1)
  }
})

test('every line of the metal keeps a whole pixel on a plain screen', function keepsLines() {
  expect(placeRimLines([0.5, 0.75, 1.25, 1], 0.6)).toEqual([0, 1, 2, 3, 4])
})

test('on a sharp screen the lines are as wide as they are drawn', function widensLines() {
  expect(placeRimLines([0.5, 1, 1.5], 4)).toEqual([0, 2, 6, 12])
})
