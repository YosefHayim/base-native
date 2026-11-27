import { describe, expect, test } from 'vitest'

import {
  METRICS_VARIANTS,
  type MetricsArrangement,
  readMetricsLayout,
} from './marketing-metrics-sections'

const KNOWN_ARRANGEMENTS: readonly MetricsArrangement[] = [
  'cards',
  'actions',
  'imageCards',
  'accent',
  'centered',
  'minimal',
  'split',
]

function listsSixteenDistinctVariants() {
  const uniqueVariants = new Set(METRICS_VARIANTS)

  expect(METRICS_VARIANTS).toHaveLength(16)
  expect(uniqueVariants.size).toBe(16)
}

function readsCardSurfaces() {
  expect(readMetricsLayout('lightGrayCard')).toEqual({
    arrangement: 'cards',
    brand: false,
    sequence: 1,
  })

  expect(readMetricsLayout('darkBrandCard')).toEqual({
    arrangement: 'cards',
    brand: true,
    sequence: 1,
  })
}

function separatesNeutralAndBrandedFamilies() {
  expect(readMetricsLayout('simpleActions01').brand).toBe(false)
  expect(readMetricsLayout('imageCards02').brand).toBe(false)
  expect(readMetricsLayout('centeredTextBrand').brand).toBe(true)
  expect(readMetricsLayout('splitImage02Brand').brand).toBe(true)
}

function keepsNumberedCompositionsInOrder() {
  expect(readMetricsLayout('simpleActions01').sequence).toBe(1)
  expect(readMetricsLayout('simpleActions02').sequence).toBe(2)
  expect(readMetricsLayout('imageCards02').sequence).toBe(2)
  expect(readMetricsLayout('splitImage01').sequence).toBe(1)
  expect(readMetricsLayout('splitImage02Brand').sequence).toBe(2)
}

function mapsEveryVariantToKnownArrangement() {
  function hasKnownArrangement(variant: (typeof METRICS_VARIANTS)[number]) {
    const { arrangement } = readMetricsLayout(variant)

    return KNOWN_ARRANGEMENTS.includes(arrangement)
  }

  expect(METRICS_VARIANTS.every(hasKnownArrangement)).toBe(true)
}

describe('readMetricsLayout', function describeReadMetricsLayout() {
  test('lists sixteen distinct variants', listsSixteenDistinctVariants)
  test('reads the card surfaces', readsCardSurfaces)
  test(
    'separates neutral and branded families',
    separatesNeutralAndBrandedFamilies,
  )
  test('keeps numbered compositions in order', keepsNumberedCompositionsInOrder)
  test(
    'maps every variant to a known arrangement',
    mapsEveryVariantToKnownArrangement,
  )
})
