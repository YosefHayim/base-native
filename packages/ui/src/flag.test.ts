import { describe, expect, test } from 'vitest'

import { readFlagArtwork, readFlagBox } from './flag'

function returnsNullWhenTheCodeIsUnknown() {
  const artwork = readFlagArtwork('NOT_A_CODE', 'rectangle')

  expect(artwork).toBeNull()
}

function returnsTheIsraelRectangle() {
  const artwork = readFlagArtwork('IL', 'rectangle')

  expect(artwork?.startsWith('<svg')).toBe(true)
}

function keepsTheSquareDifferentFromTheRectangle() {
  const rectangle = readFlagArtwork('IL', 'rectangle')
  const square = readFlagArtwork('IL', 'square')

  expect(square).not.toBeNull()
  expect(square).not.toBe(rectangle)
}

function returnsTheAbkhaziaCircle() {
  const artwork = readFlagArtwork('GE-AB', 'circle')

  expect(artwork?.startsWith('<svg')).toBe(true)
}

function returnsTheMediumRectangle() {
  const box = readFlagBox('rectangle', 'md')

  expect(box).toEqual({ width: 30, height: 20 })
}

function returnsTheSmallSquare() {
  const box = readFlagBox('square', 'sm')

  expect(box).toEqual({ width: 16, height: 16 })
}

function returnsTheLargeCircle() {
  const box = readFlagBox('circle', 'lg')

  expect(box).toEqual({ width: 32, height: 32 })
}

function returnsTheExtraLargeRectangle() {
  const box = readFlagBox('rectangle', 'xl')

  expect(box).toEqual({ width: 60, height: 40 })
}

function describeReadFlagArtwork() {
  test('returns null when the code is unknown', returnsNullWhenTheCodeIsUnknown)
  test('returns the rectangle artwork for Israel', returnsTheIsraelRectangle)
  test(
    'keeps the square different from the rectangle',
    keepsTheSquareDifferentFromTheRectangle,
  )
  test('returns the circle artwork for Abkhazia', returnsTheAbkhaziaCircle)
}

function describeReadFlagBox() {
  test('returns the medium rectangle', returnsTheMediumRectangle)
  test('returns the small square', returnsTheSmallSquare)
  test('returns the large circle', returnsTheLargeCircle)
  test('returns the extra large rectangle', returnsTheExtraLargeRectangle)
}

describe('readFlagArtwork', describeReadFlagArtwork)
describe('readFlagBox', describeReadFlagBox)
