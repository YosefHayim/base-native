import { describe, expect, test } from 'vitest'

import { placePersonInPicture } from './people-framing'

const headAndShoulders = { left: 30, top: -50, width: 190, height: 383 }

const pictures = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 1024, height: 768 },
  { name: 'wide window', width: 1440, height: 900 },
  { name: 'small self view', width: 116, height: 164 },
]

describe('a person in the picture of a call', function describeFraming() {
  test.each(pictures)('fits in whole on a $name', function checkFit(picture) {
    const { unit, left, top } = placePersonInPicture(headAndShoulders, picture)
    const personWidth = headAndShoulders.width * unit
    const personHeight = headAndShoulders.height * unit

    // Less than a thousandth of a point is only rounding.
    expect(left).toBeGreaterThan(-0.001)
    expect(top).toBeGreaterThan(-0.001)
    expect(left + personWidth).toBeLessThan(picture.width + 0.001)
    expect(top + personHeight).toBeCloseTo(picture.height)
  })

  test('is as large as a phone is wide', function checkPhone() {
    const { unit } = placePersonInPicture(headAndShoulders, {
      width: 390,
      height: 844,
    })

    expect(headAndShoulders.width * unit).toBeCloseTo(390)
  })

  test('sits in the middle of a wide window, with room on both sides', function checkRoom() {
    const { unit, left } = placePersonInPicture(headAndShoulders, {
      width: 1440,
      height: 900,
    })
    const personWidth = headAndShoulders.width * unit

    expect(personWidth).toBeLessThan(1440 / 2)
    expect(left).toBeCloseTo((1440 - personWidth) / 2)
  })
})
