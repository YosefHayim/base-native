import { describe, expect, test } from 'vitest'

import { drawHalfOutline, readHalfOutlineLength } from './undo-button-outline'

const squareButton = { width: 102, height: 42, cornerRadius: 0, lineWidth: 2 }
const softButton = { width: 102, height: 42, cornerRadius: 11, lineWidth: 2 }

describe('the closing line of an undo button', function describeLine() {
  test('two halves go once around the whole edge', function goesAround() {
    expect(readHalfOutlineLength(squareButton) * 2).toBe(2 * (100 + 40))
  })

  test('round corners make the way shorter', function followsCorners() {
    const straightParts = 80 + 20
    const bothCorners = Math.PI * 10

    expect(readHalfOutlineLength(softButton)).toBeCloseTo(
      straightParts + bothCorners,
    )
  })

  test('both halves start in the middle below and meet in the middle above', function meetsInMiddle() {
    const leftHalf = drawHalfOutline(softButton, 'left')
    const rightHalf = drawHalfOutline(softButton, 'right')

    expect(leftHalf.startsWith('M51 41H11')).toBe(true)
    expect(leftHalf.endsWith('A10 10 0 0 1 11 1H51')).toBe(true)
    expect(rightHalf.startsWith('M51 41H91')).toBe(true)
    expect(rightHalf.endsWith('A10 10 0 0 0 91 1H51')).toBe(true)
  })

  test('very round corners stop at a pill shape', function staysPill() {
    const pill = { ...squareButton, cornerRadius: 999 }
    const straightAcross = 100 - 40
    const halfCircle = Math.PI * 20

    expect(readHalfOutlineLength(pill)).toBeCloseTo(straightAcross + halfCircle)
  })
})
