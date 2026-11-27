import { describe, expect, test } from 'vitest'

import { BRAND_ICON_SVGS } from './brand-icon-svgs'
import {
  type BrandIconName,
  listBrandIconNames,
  readBrandIconDefinition,
} from './brand-icon-registry'

function readViewBox(svg: string): string | null {
  return svg.match(/viewBox="([^"]+)"/)?.[1] ?? null
}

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

    expect(readViewBox(definition.svg)).toMatch(
      /^-?\d+(?:\.\d+)? -?\d+(?:\.\d+)? \d+(?:\.\d+)? \d+(?:\.\d+)?$/,
    )
    expect(definition.title.length).toBeGreaterThan(0)
    expect(definition.source).toMatch(/^https?:\/\//)
    expect(definition.color).toMatch(/^#[0-9a-f]{6}$/)
  }
}

function usesVendoredSvgSourceForEveryBrand() {
  for (const name of listBrandIconNames()) {
    const definition = readBrandIconDefinition(name)

    expect(definition.svg).toBe(BRAND_ICON_SVGS[name])
    expect(definition.svg).toContain('<svg')
    expect(definition.svg).toContain('<path')
    expect(definition.svg).not.toMatch(/\sfill=/)
    expect(definition).not.toHaveProperty('path')
    expect(definition).not.toHaveProperty('paths')
  }
}

function keepsEveryVendoredSvgOnItsNativeCanvas() {
  for (const name of listBrandIconNames()) {
    const definition = readBrandIconDefinition(name)

    expect(readViewBox(definition.svg)).toBe('0 0 24 24')
  }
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
  test('uses vendored SVG source for every brand', usesVendoredSvgSourceForEveryBrand)
  test('keeps every vendored SVG on its native canvas', keepsEveryVendoredSvgOnItsNativeCanvas)
}

function describeReadBrandIconDefinition() {
  test('throws when the name is unknown', throwsWhenTheNameIsUnknown)
}

describe('listBrandIconNames', describeListBrandIconNames)
describe('readBrandIconDefinition', describeReadBrandIconDefinition)
