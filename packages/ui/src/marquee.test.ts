import { describe, expect, test } from 'vitest'

import { listExtraCopies, pickGlideRange } from './marquee'

function measureWidthLeft(frameWidth: number, rowWidth: number) {
  const rowCount = 2 + listExtraCopies(frameWidth, rowWidth).length

  // The moment before a lap ends, the first row is out of the frame.
  return (rowCount - 1) * rowWidth
}

describe('a marquee', function describeMarquee() {
  test('fills the whole frame until the end of a lap', function fillsFrame() {
    expect(measureWidthLeft(700, 90)).toBeGreaterThanOrEqual(700)
    expect(measureWidthLeft(700, 700)).toBeGreaterThanOrEqual(700)
    expect(measureWidthLeft(700, 2400)).toBeGreaterThanOrEqual(700)
  })

  test('draws no more rows than it needs', function drawsFewRows() {
    expect(listExtraCopies(700, 2400)).toEqual([])
    expect(listExtraCopies(700, 350)).toEqual([0])
  })

  test('ends a lap exactly one row further, so no seam shows', function noSeam() {
    expect(pickGlideRange('start', 512)).toEqual([0, -512])
    expect(pickGlideRange('end', 512)).toEqual([-512, 0])
  })

  test('moves to the right in a right-to-left app', function goesRight() {
    expect(pickGlideRange('start', -512)).toEqual([0, 512])
  })
})
