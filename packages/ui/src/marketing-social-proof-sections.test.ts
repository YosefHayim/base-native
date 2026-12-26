import { describe, expect, test } from 'vitest'

import {
  describeLooks,
  groupLogosInRows,
  readSocialProofPalette,
} from './marketing-social-proof-sections'
import { theme } from './theme'

interface TestLogo {
  id: string
  label: string
}

function makeLogos(count: number): TestLogo[] {
  const logos: TestLogo[] = []

  for (let index = 0; index < count; index += 1) {
    logos.push({ id: `logo-${index}`, label: `Brand ${index}` })
  }

  return logos
}

function readLogoId(logo: TestLogo): string {
  return logo.id
}

function usesNeutralInkForTheDefaultAppearance() {
  const palette = readSocialProofPalette('default', describeLooks(theme))

  expect(palette.title.color).toBe(theme.foreground)
  expect(palette.section.backgroundColor).toBe(theme.background)
}

function usesBrandSurfaceForTheBrandAppearance() {
  const palette = readSocialProofPalette('brand', describeLooks(theme))

  expect(palette.section.backgroundColor).toBe(theme.primary)
  expect(palette.plate.backgroundColor).toBe(theme.primaryForeground)
  expect(palette.title.color).toBe(theme.primaryForeground)
}

function keepsBrandTextOffTheNeutralPalette() {
  const neutral = readSocialProofPalette('default', describeLooks(theme))
  const brand = readSocialProofPalette('brand', describeLooks(theme))

  expect(brand.title.color).not.toBe(neutral.title.color)
  expect(brand.rule.backgroundColor).not.toBe(neutral.rule.backgroundColor)
}

function groupsSixLogosIntoRowsOfFour() {
  const rows = groupLogosInRows(makeLogos(6), 4)

  expect(rows).toHaveLength(2)
  expect(rows[0]?.map(readLogoId)).toEqual([
    'logo-0',
    'logo-1',
    'logo-2',
    'logo-3',
  ])
  expect(rows[1]?.map(readLogoId)).toEqual(['logo-4', 'logo-5'])
}

function returnsNoRowsForAnEmptyList() {
  expect(groupLogosInRows(makeLogos(0), 5)).toEqual([])
}

function treatsZeroColumnsAsOne() {
  const rows = groupLogosInRows(makeLogos(3), 0)

  expect(rows).toHaveLength(3)
  expect(rows[0]).toEqual([{ id: 'logo-0', label: 'Brand 0' }])
}

function describeReadSocialProofPalette() {
  test(
    'uses neutral ink for the default appearance',
    usesNeutralInkForTheDefaultAppearance,
  )
  test(
    'uses the brand surface for the brand appearance',
    usesBrandSurfaceForTheBrandAppearance,
  )
  test(
    'keeps brand text off the neutral palette',
    keepsBrandTextOffTheNeutralPalette,
  )
}

function describeGroupLogosInRows() {
  test('groups six logos into rows of four', groupsSixLogosIntoRowsOfFour)
  test('returns no rows for an empty list', returnsNoRowsForAnEmptyList)
  test('treats zero columns as one', treatsZeroColumnsAsOne)
}

describe('readSocialProofPalette', describeReadSocialProofPalette)
describe('groupLogosInRows', describeGroupLogosInRows)
