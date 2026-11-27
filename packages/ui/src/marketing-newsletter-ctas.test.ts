import { describe, expect, test } from 'vitest'

import {
  canSubmitNewsletterEmail,
  type MarketingNewsletterCtaLayout,
  readNewsletterPattern,
} from './marketing-newsletter-ctas'

const ALL_LAYOUTS: readonly MarketingNewsletterCtaLayout[] = [
  'iphone01',
  'iphone02',
  'iphone03',
  'iphone04',
  'screen01',
  'screen02',
  'screen03',
  'screen04',
  'horizontalCard',
  'verticalCard',
  'horizontalCardBrand',
  'verticalCardBrand',
  'simpleCentered',
  'simpleLeft',
  'simpleCenteredBrand',
  'simpleLeftBrand',
]

function acceptsTrimmedAddressWithDomain() {
  expect(canSubmitNewsletterEmail('  ada@studio.test  ')).toBe(true)
}

function rejectsAddressWithoutAtSign() {
  expect(canSubmitNewsletterEmail('ada.studio.test')).toBe(false)
}

function rejectsAddressWithoutDomainDot() {
  expect(canSubmitNewsletterEmail('ada@studio')).toBe(false)
}

function rejectsAddressWithTrailingDot() {
  expect(canSubmitNewsletterEmail('ada@studio.')).toBe(false)
}

function describeCanSubmitNewsletterEmail() {
  test(
    'accepts a trimmed address with a dotted domain',
    acceptsTrimmedAddressWithDomain,
  )
  test('rejects an address without an at sign', rejectsAddressWithoutAtSign)
  test(
    'rejects an address without a domain dot',
    rejectsAddressWithoutDomainDot,
  )
  test('rejects an address ending in a dot', rejectsAddressWithTrailingDot)
}

describe('canSubmitNewsletterEmail', describeCanSubmitNewsletterEmail)

function readStep(layout: MarketingNewsletterCtaLayout) {
  return readNewsletterPattern(layout).step
}

function readsFourIphoneSteps() {
  const layouts: readonly MarketingNewsletterCtaLayout[] = [
    'iphone01',
    'iphone02',
    'iphone03',
    'iphone04',
  ]

  expect(layouts.map(readStep)).toEqual([1, 2, 3, 4])
}

function readsFourScreenSteps() {
  const layouts: readonly MarketingNewsletterCtaLayout[] = [
    'screen01',
    'screen02',
    'screen03',
    'screen04',
  ]

  expect(layouts.map(readStep)).toEqual([1, 2, 3, 4])
}

function readsCardArrangementsAndBrands() {
  const horizontal = readNewsletterPattern('horizontalCard')
  const vertical = readNewsletterPattern('verticalCard')
  const horizontalBrand = readNewsletterPattern('horizontalCardBrand')
  const verticalBrand = readNewsletterPattern('verticalCardBrand')

  expect([
    horizontal.card,
    vertical.card,
    horizontalBrand.card,
    verticalBrand.card,
  ]).toEqual(['horizontal', 'vertical', 'horizontal', 'vertical'])
  expect([horizontal.isBrand, vertical.isBrand]).toEqual([false, false])
  expect([horizontalBrand.isBrand, verticalBrand.isBrand]).toEqual([
    true,
    true,
  ])
}

function readsSimpleAlignmentsAndBrands() {
  const centered = readNewsletterPattern('simpleCentered')
  const left = readNewsletterPattern('simpleLeft')
  const centeredBrand = readNewsletterPattern('simpleCenteredBrand')
  const leftBrand = readNewsletterPattern('simpleLeftBrand')

  expect([
    centered.alignment,
    left.alignment,
    centeredBrand.alignment,
    leftBrand.alignment,
  ]).toEqual(['center', 'left', 'center', 'left'])
  expect([centered.isBrand, left.isBrand]).toEqual([false, false])
  expect([centeredBrand.isBrand, leftBrand.isBrand]).toEqual([true, true])
}

function patternKey(layout: MarketingNewsletterCtaLayout) {
  return JSON.stringify(readNewsletterPattern(layout))
}

function givesEveryLayoutItsOwnPattern() {
  const keys = ALL_LAYOUTS.map(patternKey)

  expect(ALL_LAYOUTS).toHaveLength(16)
  expect(new Set(keys).size).toBe(16)
}

function describeReadNewsletterPattern() {
  test('reads the four iPhone mockup steps', readsFourIphoneSteps)
  test('reads the four screen mockup steps', readsFourScreenSteps)
  test(
    'reads card arrangements and brand flags',
    readsCardArrangementsAndBrands,
  )
  test(
    'reads simple alignments and brand flags',
    readsSimpleAlignmentsAndBrands,
  )
  test('gives every layout its own pattern', givesEveryLayoutItsOwnPattern)
}

describe('readNewsletterPattern', describeReadNewsletterPattern)
