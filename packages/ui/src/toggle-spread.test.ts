import { describe, expect, test } from 'vitest'

import { readFarthestCorner } from './toggle-spread'

function reachesTheFarCorner() {
  const touchedAtTheStart = { start: 0, top: 0, width: 80, height: 60 }

  expect(readFarthestCorner(touchedAtTheStart)).toBe(100)
}

function reachesEveryCornerFromTheMiddle() {
  const touchedInTheMiddle = { start: 40, top: 30, width: 80, height: 60 }

  expect(readFarthestCorner(touchedInTheMiddle)).toBe(50)
}

describe('the color of a toggle', function describeSpread() {
  test('covers the corner farthest from the finger', reachesTheFarCorner)
  test(
    'grows no further than it must from the middle',
    reachesEveryCornerFromTheMiddle,
  )
})
