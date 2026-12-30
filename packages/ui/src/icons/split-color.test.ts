import { describe, expect, test } from 'vitest'

import { splitColorNumber } from './split-color'

// Half solid, red 10, green 20, blue 30.
const HALF_SOLID = 0x800a141e

describe('A see through color of a line icon', () => {
  test('is drawn solid and faded as a whole, so joints look even', () => {
    expect(splitColorNumber(HALF_SOLID)).toEqual({
      solidColor: 'rgb(10, 20, 30)',
      opacity: 128 / 255,
    })
  })

  test('reads the number with a minus sign that Android gives', () => {
    expect(splitColorNumber(HALF_SOLID - 4294967296)).toEqual(
      splitColorNumber(HALF_SOLID),
    )
  })
})
