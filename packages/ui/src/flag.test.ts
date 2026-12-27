import { describe, expect, test } from 'vitest'

import { listFlagCodes, readFlagArtwork, readFlagBox } from './flag'

const FLAG_SHAPES = ['rectangle', 'square', 'circle'] as const

// Apps already use these names for the flags without a country code of their own.
const REGIONAL_CODES = [
  'BQ-SA',
  'BQ-SE',
  'CA-BC',
  'CL-EI',
  'EA-ML',
  'EC-W',
  'ES-BV',
  'ES-CE',
  'ES-IB',
  'FL-BR',
  'FR-COR',
  'GB-ORK',
  'GB-SCT',
  'GB-WLS',
  'GE-AB',
  'IT-82',
  'IT-88',
  'MD-SN',
  'PT-20',
  'PT-30',
  'TB',
  'US-HI',
  'US-MP',
  'XC',
  'XO',
  'XS',
]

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

function keepsEveryCodeAppsAlreadyUse() {
  expect(listFlagCodes()).toHaveLength(261)
  expect(listFlagCodes()).toEqual(expect.arrayContaining(REGIONAL_CODES))
}

function drawsEveryFlagInEveryShape() {
  for (const code of listFlagCodes()) {
    for (const shape of FLAG_SHAPES) {
      const artwork = readFlagArtwork(code, shape)

      expect(artwork, `${code} ${shape}`).toContain('<path')
    }
  }
}

// Two flags on one screen would share an id, and one would take the other's shape.
function usesNoIdsInTheDrawings() {
  for (const code of listFlagCodes()) {
    for (const shape of FLAG_SHAPES) {
      const artwork = readFlagArtwork(code, shape)

      expect(artwork, `${code} ${shape}`).not.toContain(' id=')
      expect(artwork, `${code} ${shape}`).not.toContain('url(')
    }
  }
}

// ISO 3166-2: IT-82 is Sicily, IT-88 is Sardinia. Only Sicily's flag has yellow.
function givesSicilyAndSardiniaTheirOwnFlag() {
  const yellow = '#ffda44'

  for (const shape of FLAG_SHAPES) {
    expect(readFlagArtwork('IT-82', shape)).toContain(yellow)
    expect(readFlagArtwork('IT-88', shape)).not.toContain(yellow)
  }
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
  test('keeps every code apps already use', keepsEveryCodeAppsAlreadyUse)
  test('draws every flag in every shape', drawsEveryFlagInEveryShape)
  test('uses no ids, so many flags fit on one screen', usesNoIdsInTheDrawings)
  test(
    'gives Sicily and Sardinia their own flag',
    givesSicilyAndSardiniaTheirOwnFlag,
  )
}

function describeReadFlagBox() {
  test('returns the medium rectangle', returnsTheMediumRectangle)
  test('returns the small square', returnsTheSmallSquare)
  test('returns the large circle', returnsTheLargeCircle)
  test('returns the extra large rectangle', returnsTheExtraLargeRectangle)
}

describe('readFlagArtwork', describeReadFlagArtwork)
describe('readFlagBox', describeReadFlagBox)
