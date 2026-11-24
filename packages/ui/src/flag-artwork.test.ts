import { describe, expect, test } from 'vitest'

import { readFlagArtwork } from './flag-artwork'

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

function describeReadFlagArtwork() {
  test('returns null when the code is unknown', returnsNullWhenTheCodeIsUnknown)
  test('returns the rectangle artwork for Israel', returnsTheIsraelRectangle)
  test(
    'keeps the square different from the rectangle',
    keepsTheSquareDifferentFromTheRectangle,
  )
  test('returns the circle artwork for Abkhazia', returnsTheAbkhaziaCircle)
}

describe('readFlagArtwork', describeReadFlagArtwork)
