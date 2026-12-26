import { describe, expect, test } from 'vitest'
import type {
  HeroHeaderFamily,
  MarketingHeroHeaderVariant,
} from './marketing-hero-headers'
import {
  canSubmitHeroEmail,
  MARKETING_HERO_HEADER_VARIANTS,
  readHeroHeaderSpec,
} from './marketing-hero-headers'

const EXPECTED_FAMILY_COUNTS: Readonly<Record<HeroHeaderFamily, number>> = {
  abstractAngles: 4,
  cardMockup: 11,
  colorCard: 4,
  geometricShapes: 3,
  iphoneMockup: 4,
  screenMockup: 8,
  simpleText: 2,
  splitForm: 2,
  splitImage: 6,
}

function countInFamily(family: HeroHeaderFamily): number {
  function belongsToFamily(variant: MarketingHeroHeaderVariant) {
    const spec = readHeroHeaderSpec(variant)

    return spec.family == family
  }

  const matches = MARKETING_HERO_HEADER_VARIANTS.filter(belongsToFamily)

  return matches.length
}

function readSide(variant: MarketingHeroHeaderVariant): string {
  return readHeroHeaderSpec(variant).side
}

function readCardCount(variant: MarketingHeroHeaderVariant): number {
  return readHeroHeaderSpec(variant).cardCount
}

function compositionKey(variant: MarketingHeroHeaderVariant): string {
  return JSON.stringify(readHeroHeaderSpec(variant))
}

function listsFortyFourUniqueVariants() {
  const unique = new Set(MARKETING_HERO_HEADER_VARIANTS)

  expect(MARKETING_HERO_HEADER_VARIANTS).toHaveLength(44)
  expect(unique.size).toBe(44)
}

function coversEveryNamedFamilyInTheBrief() {
  const families = Object.keys(EXPECTED_FAMILY_COUNTS) as HeroHeaderFamily[]

  function hasExpectedCount(family: HeroHeaderFamily) {
    expect(countInFamily(family)).toBe(EXPECTED_FAMILY_COUNTS[family])
  }

  families.forEach(hasExpectedCount)
}

function alternatesTheSplitImageSides() {
  const splitImages = [
    'split-image-01',
    'split-image-02',
    'split-image-03',
    'split-image-04',
    'split-image-05',
    'split-image-06',
  ] as const

  const sides = splitImages.map(readSide)

  expect(sides).toEqual(['left', 'right', 'left', 'right', 'left', 'right'])
}

function keepsElevenCardMockupDesigns() {
  function belongsToCardMockup(variant: MarketingHeroHeaderVariant) {
    const spec = readHeroHeaderSpec(variant)

    return spec.family == 'cardMockup'
  }

  const cardVariants =
    MARKETING_HERO_HEADER_VARIANTS.filter(belongsToCardMockup)
  const cardCounts = cardVariants.map(readCardCount)

  expect(cardVariants).toHaveLength(11)
  expect(Math.min(...cardCounts)).toBe(2)
  expect(new Set(cardCounts).size).toBeGreaterThan(1)
}

function omitsGeometricShapesTwo() {
  function isGeometricShape(variant: MarketingHeroHeaderVariant) {
    return variant.startsWith('geometric-shapes-')
  }

  const shapes = MARKETING_HERO_HEADER_VARIANTS.filter(isGeometricShape)

  expect(shapes).toEqual([
    'geometric-shapes-01',
    'geometric-shapes-03',
    'geometric-shapes-04',
  ])
}

function givesEveryVariantItsOwnComposition() {
  const keys = MARKETING_HERO_HEADER_VARIANTS.map(compositionKey)

  expect(new Set(keys).size).toBe(MARKETING_HERO_HEADER_VARIANTS.length)
}

function describeMarketingHeroHeaderVariants() {
  test('lists forty four unique variant names', listsFortyFourUniqueVariants)
  test(
    'covers every family with the count from the brief',
    coversEveryNamedFamilyInTheBrief,
  )
  test('alternates the split image sides', alternatesTheSplitImageSides)
  test('keeps eleven card mockup designs', keepsElevenCardMockupDesigns)
  test('omits geometric shapes two', omitsGeometricShapesTwo)
  test(
    'gives every variant its own composition',
    givesEveryVariantItsOwnComposition,
  )
}

describe('marketing hero header variants', describeMarketingHeroHeaderVariants)

function refusesABlankEmail() {
  expect(canSubmitHeroEmail('')).toBe(false)
  expect(canSubmitHeroEmail('   ')).toBe(false)
  expect(canSubmitHeroEmail('maya@studio.co')).toBe(true)
}

function describeMarketingHeroSignUp() {
  test('does not sign up a blank email', refusesABlankEmail)
}

describe('marketing hero header sign up', describeMarketingHeroSignUp)
