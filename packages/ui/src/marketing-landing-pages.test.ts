import { describe, expect, test } from 'vitest'

import {
  type LandingPagesFeatureWords,
  landingPagesVariants,
  pickLandingPagesComposition,
  pickLandingPagesTone,
  readLandingPagesFeatures,
} from './marketing-landing-pages'

const featureWords = {
  featureOneBody: 'The first body line.',
  featureOneTitle: 'First feature',
  featureFourBody: 'The fourth body line.',
  featureFourTitle: 'Fourth feature',
  featureThreeBody: 'The third body line.',
  featureThreeTitle: 'Third feature',
  featureTwoBody: 'The second body line.',
  featureTwoTitle: 'Second feature',
} satisfies LandingPagesFeatureWords

function coversEveryVariantWithAComposition() {
  for (const variant of landingPagesVariants) {
    const composition = pickLandingPagesComposition(variant)

    expect(composition.closing).toBeDefined()
    expect(composition.features).toBeDefined()
    expect(composition.hero).toBeDefined()
    expect(composition.navigation).toBeDefined()
    expect(composition.proof).toBeDefined()
    expect(composition.tone).toBeDefined()
  }
}

function keepsEveryVariantVisuallyDistinct() {
  const signatures = landingPagesVariants.map(function readSignature(variant) {
    return JSON.stringify(pickLandingPagesComposition(variant))
  })

  expect(new Set(signatures).size).toBe(landingPagesVariants.length)
}

describe(
  'pickLandingPagesComposition',
  function describePickLandingPagesComposition() {
    test('covers every listed variant', coversEveryVariantWithAComposition)
    test(
      'gives each variant its own composition',
      keepsEveryVariantVisuallyDistinct,
    )
  },
)

function marksTheBrandedVariantsAsBranded() {
  for (const variant of landingPagesVariants) {
    const expectedTone = variant.startsWith('brand') ? 'brand' : 'plain'

    expect(pickLandingPagesTone(variant)).toBe(expectedTone)
  }
}

describe('pickLandingPagesTone', function describePickLandingPagesTone() {
  test(
    'separates branded pages from default pages',
    marksTheBrandedVariantsAsBranded,
  )
})

function showsFourFeaturesInTheGrid() {
  const features = readLandingPagesFeatures('grid', featureWords)

  expect(features).toHaveLength(4)
  expect(features[3]?.title).toBe(featureWords.featureFourTitle)
}

function showsThreeFeaturesInTheOtherLayouts() {
  const layouts = ['cards', 'list', 'alternating'] as const

  for (const layout of layouts) {
    const features = readLandingPagesFeatures(layout, featureWords)

    expect(features).toHaveLength(3)
    expect(features[0]?.title).toBe(featureWords.featureOneTitle)
  }
}

function keepsTheFeatureOrderStable() {
  const features = readLandingPagesFeatures('cards', featureWords)
  const titles = features.map(function readTitle(feature) {
    return feature.title
  })

  expect(titles).toEqual([
    featureWords.featureOneTitle,
    featureWords.featureTwoTitle,
    featureWords.featureThreeTitle,
  ])
}

describe(
  'readLandingPagesFeatures',
  function describeReadLandingPagesFeatures() {
    test('adds a fourth card to the grid', showsFourFeaturesInTheGrid)
    test(
      'keeps three features in the other layouts',
      showsThreeFeaturesInTheOtherLayouts,
    )
    test('keeps the feature order stable', keepsTheFeatureOrderStable)
  },
)
