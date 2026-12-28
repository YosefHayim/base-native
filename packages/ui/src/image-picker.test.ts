import { describe, expect, test } from 'vitest'

import {
  BAND_AMOUNTS,
  fillAmounts,
  findNearestBand,
  listMixLayers,
  slideAmount,
  writeAmount,
} from './image-picker-amounts'

const slide = {
  startAmount: 0,
  movedAcross: 0,
  photoWidth: 200,
  isRightToLeft: false,
}

describe('sliding on the photo', function describeSliding() {
  test('the mark on the scale keeps up with the finger', function keepsUp() {
    expect(slideAmount({ ...slide, movedAcross: 40 })).toBe(40)
    expect(slideAmount({ ...slide, photoWidth: 400, movedAcross: 40 })).toBe(20)
  })

  test('it goes on from the amount that was picked', function goesOn() {
    expect(slideAmount({ ...slide, startAmount: 40, movedAcross: -10 })).toBe(
      30,
    )
  })

  test('it stops at 100 on both sides', function stopsAtTheEnds() {
    expect(slideAmount({ ...slide, movedAcross: 900 })).toBe(100)
    expect(slideAmount({ ...slide, movedAcross: -900 })).toBe(-100)
  })

  test('zero holds on a little, so it is easy to find', function zeroHolds() {
    expect(slideAmount({ ...slide, movedAcross: 2 })).toBe(0)
    expect(slideAmount({ ...slide, movedAcross: 3 })).toBe(3)
  })

  test('to the left is more where reading starts at the right', function mirrors() {
    expect(
      slideAmount({ ...slide, movedAcross: -40, isRightToLeft: true }),
    ).toBe(40)
  })
})

describe('the test strip', function describeStrip() {
  test('the photo as it is stands in the middle', function middleIsZero() {
    expect(BAND_AMOUNTS[2]).toBe(0)
  })

  test('the photo goes back into the nearest band', function findsNearest() {
    expect(findNearestBand(-100)).toBe(0)
    expect(findNearestBand(0)).toBe(2)
    expect(findNearestBand(19)).toBe(2)
    expect(findNearestBand(33)).toBe(3)
    expect(findNearestBand(100)).toBe(4)
  })
})

describe('the amounts', function describeAmounts() {
  test('a missing amount leaves the photo as it was', function fillsWithZero() {
    expect(fillAmounts({ light: 20 })).toEqual({
      light: 20,
      contrast: 0,
      color: 0,
      warmth: 0,
    })
  })

  test('an amount past the end counts as the end', function keepsInside() {
    const amounts = fillAmounts({ light: 400, warmth: -120 })

    expect(amounts.light).toBe(100)
    expect(amounts.warmth).toBe(-100)
  })

  test('an untouched photo gets no layers at all', function hasNoLayers() {
    expect(listMixLayers(fillAmounts({}))).toEqual([])
  })

  test('no color at all is black and white', function losesAllColor() {
    expect(listMixLayers(fillAmounts({ color: -100 }))).toEqual([
      { mode: 'saturation', color: '#808080', opacity: 1 },
    ])
  })

  test('twice the amount is twice as strong', function growsEvenly() {
    const [weak] = listMixLayers(fillAmounts({ warmth: 40 }))
    const [strong] = listMixLayers(fillAmounts({ warmth: 80 }))

    expect(strong?.opacity).toBeCloseTo((weak?.opacity ?? 0) * 2)
  })

  test('more and less are told apart by a sign', function writesSigns() {
    expect(writeAmount(40)).toBe('+40')
    expect(writeAmount(-40)).toBe('−40')
    expect(writeAmount(0)).toBe('0')
  })
})
