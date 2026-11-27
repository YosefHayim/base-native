import { describe, expect, test } from 'vitest'

import {
  type BrandIconName,
  listBrandIconNames,
  readBrandIconDefinition,
} from './brand-icon-registry'

function listsEverySocialPlatformAndGooglePlay() {
  const names = listBrandIconNames()

  expect(new Set(names).size).toBe(names.length)
  expect(names).toContain('google')
  expect(names).toContain('google-play')
  expect(names).toContain('tiktok')
}

function givesEveryBrandAViewBoxAndProvenance() {
  for (const name of listBrandIconNames()) {
    const definition = readBrandIconDefinition(name)

    expect(definition.viewBox).toMatch(
      /^-?\d+(?:\.\d+)? -?\d+(?:\.\d+)? \d+(?:\.\d+)? \d+(?:\.\d+)?$/,
    )
    expect(definition.title.length).toBeGreaterThan(0)
    expect(definition.source).toMatch(/^https?:\/\//)
    expect(definition.color).toMatch(/^#[0-9a-f]{6}$/)
  }
}

function keepsOfficialMultiColorArtInTheRegistry() {
  const multiColorNames = [
    'amazon',
    'dribble',
    'figma',
    'google',
    'microsoft',
    'slack',
    'tiktok',
  ] as const

  for (const name of multiColorNames) {
    const definition = readBrandIconDefinition(name)
    const colors = definition.paths?.map(function readColor(path) {
      return path.color
    }) ?? []

    expect(definition.paths?.length).toBeGreaterThan(1)
    expect(new Set(colors).size).toBeGreaterThan(1)
  }
}

function keepsTikTokOffsetLayersInsideTheCanvas() {
  const tiktok = readBrandIconDefinition('tiktok')
  const colors = tiktok.paths?.map(function readColor(path) {
    return path.color
  }) ?? []

  expect(tiktok.viewBox).toBe('-1.4 -1.4 26.8 26.8')
  expect(colors).toContain('#25f4ee')
  expect(colors).toContain('#fe2c55')
  expect(colors).toContain('#010101')
}

function throwsWhenTheNameIsUnknown() {
  const unknown = 'not-a-brand' as BrandIconName

  expect(function readUnknownBrand() {
    readBrandIconDefinition(unknown)
  }).toThrow('brand icon name is unknown')
}

function describeListBrandIconNames() {
  test('lists every social platform and Google Play', listsEverySocialPlatformAndGooglePlay)
  test('gives every brand a viewBox and provenance', givesEveryBrandAViewBoxAndProvenance)
  test('keeps official multi-color art in the registry', keepsOfficialMultiColorArtInTheRegistry)
  test('keeps TikTok offset layers inside the canvas', keepsTikTokOffsetLayersInsideTheCanvas)
}

function describeReadBrandIconDefinition() {
  test('throws when the name is unknown', throwsWhenTheNameIsUnknown)
}

describe('listBrandIconNames', describeListBrandIconNames)
describe('readBrandIconDefinition', describeReadBrandIconDefinition)
