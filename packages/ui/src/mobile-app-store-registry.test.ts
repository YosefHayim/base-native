import { describe, expect, test } from 'vitest'

import {
  type MobileAppStore,
  readStoreGlyphDefinition,
} from './mobile-app-store-registry'

const STORES: readonly MobileAppStore[] = [
  'google-play',
  'apple-app-store',
  'samsung-galaxy-store',
  'huawei-appgallery',
]

function givesEveryStoreANonEmptyGlyph() {
  for (const store of STORES) {
    const definition = readStoreGlyphDefinition(store)

    expect(definition.shapes.length).toBeGreaterThan(0)
    expect(definition.source.length).toBeGreaterThan(0)
  }
}

function sharesOneGlyphCanvas() {
  const viewBoxes = STORES.map(function readViewBox(store) {
    return readStoreGlyphDefinition(store).viewBox
  })

  expect(new Set(viewBoxes).size).toBe(1)
}

function pointsToOfficialArtworkGuidanceWhereRequired() {
  expect(readStoreGlyphDefinition('google-play').source).toContain(
    'play.google.com',
  )
  expect(readStoreGlyphDefinition('apple-app-store').source).toContain(
    'developer.apple.com',
  )
}

function throwsWhenTheStoreIsUnknown() {
  const unknown = 'not-a-store' as MobileAppStore

  expect(function readUnknownStore() {
    readStoreGlyphDefinition(unknown)
  }).toThrow('store glyph name is unknown')
}

function describeReadStoreGlyphDefinition() {
  test('gives every store a non-empty glyph', givesEveryStoreANonEmptyGlyph)
  test('shares one glyph canvas', sharesOneGlyphCanvas)
  test(
    'points to official artwork guidance where required',
    pointsToOfficialArtworkGuidanceWhereRequired,
  )
  test('throws when the store is unknown', throwsWhenTheStoreIsUnknown)
}

describe('readStoreGlyphDefinition', describeReadStoreGlyphDefinition)
