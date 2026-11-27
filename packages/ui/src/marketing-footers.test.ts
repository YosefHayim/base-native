import { describe, expect, test } from 'vitest'

import {
  MARKETING_FOOTER_VARIANTS,
  type MarketingFooterVariant,
  pickFooterDesign,
} from './marketing-footers'

function returnsThePlainLargeDesign() {
  const design = pickFooterDesign('large-01')

  expect(design.size).toBe('large')
  expect(design.tone).toBe('plain')
  expect(design.shape).toBe('columns')
  expect(design.groupCount).toBe(4)
  expect(design.feature).toBe('none')
}

function returnsTheBrandedSideNewsletterDesign() {
  const design = pickFooterDesign('largeBranded-07')

  expect(design.size).toBe('large')
  expect(design.tone).toBe('branded')
  expect(design.shape).toBe('newsletterSide')
  expect(design.groupCount).toBe(2)
  expect(design.feature).toBe('newsletter')
}

function returnsTheBrandedSmallDesign() {
  const design = pickFooterDesign('smallBranded-03')

  expect(design.size).toBe('small')
  expect(design.tone).toBe('branded')
  expect(design.shape).toBe('compactCenter')
  expect(design.showLegal).toBe(false)
}

function listsFortyUniqueVariants() {
  const uniqueVariants = new Set(MARKETING_FOOTER_VARIANTS)

  expect(MARKETING_FOOTER_VARIANTS).toHaveLength(40)
  expect(uniqueVariants.size).toBe(40)
}

function listsEachFooterFamily() {
  const familyCount = function countFamily(
    size: 'large' | 'small',
    tone: 'plain' | 'branded',
  ) {
    const family = MARKETING_FOOTER_VARIANTS.filter(
      function belongsToFamily(variant) {
        const design = pickFooterDesign(variant)

        return design.size == size && design.tone == tone
      },
    )

    return family.length
  }

  expect(familyCount('large', 'plain')).toBe(16)
  expect(familyCount('small', 'plain')).toBe(4)
  expect(familyCount('large', 'branded')).toBe(16)
  expect(familyCount('small', 'branded')).toBe(4)
}

function keepsDesignVariantInStepWithItsName() {
  function agreesWithVariant(variant: MarketingFooterVariant) {
    const design = pickFooterDesign(variant)

    return design.variant == variant
  }

  expect(MARKETING_FOOTER_VARIANTS.every(agreesWithVariant)).toBe(true)
}

function describePickFooterDesign() {
  test('returns the plain large columns design', returnsThePlainLargeDesign)
  test(
    'returns the branded side newsletter design',
    returnsTheBrandedSideNewsletterDesign,
  )
  test('returns the branded small design', returnsTheBrandedSmallDesign)
  test('lists forty unique variants', listsFortyUniqueVariants)
  test('lists each footer family', listsEachFooterFamily)
  test(
    'keeps each design in step with its variant name',
    keepsDesignVariantInStepWithItsName,
  )
}

describe('pickFooterDesign', describePickFooterDesign)
