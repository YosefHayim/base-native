import { describe, expect, test } from 'vitest'

import {
  FEATURE_DESIGNS,
  type FeatureDesign,
  type FeatureFamily,
  readFeatureArrangement,
  readFeatureDesign,
} from './marketing-features-sections'

const FAMILIES = [
  'alternating',
  'simpleIcons',
  'iconsAndImage',
  'iconCards',
  'centerMockup',
  'iconsAndMockup',
  'largeScreenMockup',
  'tabsMockup',
  'integrationIcons',
  'simpleIconsBrand',
] as const satisfies readonly FeatureFamily[]

const EXPECTED_COUNTS: Record<FeatureFamily, number> = {
  alternating: 4,
  simpleIcons: 4,
  iconsAndImage: 4,
  iconCards: 2,
  centerMockup: 2,
  iconsAndMockup: 8,
  largeScreenMockup: 2,
  tabsMockup: 12,
  integrationIcons: 4,
  simpleIconsBrand: 4,
}

function listsFortySixUniqueDesigns() {
  expect(FEATURE_DESIGNS).toHaveLength(46)
  expect(new Set(FEATURE_DESIGNS).size).toBe(46)
}

function resolvesEveryDesignToAFamily() {
  for (const design of FEATURE_DESIGNS) {
    const info = readFeatureDesign(design)

    expect(info.design).toBe(design)
    expect(FAMILIES).toContain(info.family)
    expect(info.number).toBeGreaterThan(0)
  }
}

function matchesTheBriefFamilyCounts() {
  for (const family of FAMILIES) {
    const count = FEATURE_DESIGNS.filter(function belongsToFamily(design) {
      return readFeatureDesign(design).family == family
    }).length

    expect(count).toBe(EXPECTED_COUNTS[family])
  }
}

function marksOnlyTheBrandIconsAsBrand() {
  const brandDesigns = FEATURE_DESIGNS.filter(function isBrand(design) {
    return readFeatureDesign(design).tone == 'brand'
  })

  expect(brandDesigns).toHaveLength(4)
  expect(brandDesigns).toEqual([
    'simpleIconsBrand01',
    'simpleIconsBrand02',
    'simpleIconsBrand03',
    'simpleIconsBrand04',
  ])
}

function readsTheNumberFromTheDesignName() {
  expect(readFeatureDesign('tabsMockup12').number).toBe(12)
  expect(readFeatureDesign('alternating01').number).toBe(1)
}

function alternatesTheFirstFourRows() {
  const first = readFeatureArrangement('alternating01')
  const second = readFeatureArrangement('alternating02')
  const third = readFeatureArrangement('alternating03')

  expect(first.isReversed).toBe(false)
  expect(second.isReversed).toBe(true)
  expect(first.hasButton).toBe(true)
  expect(second.hasButton).toBe(false)
  expect(third.columns).toBe(2)
}

function givesTabsOnlyToTabsMockups() {
  const tabbed = FEATURE_DESIGNS.filter(function hasTabStrip(design) {
    return readFeatureArrangement(design).hasTabs
  })

  expect(tabbed).toHaveLength(12)
  expect(tabbed[0]).toBe('tabsMockup01')
  expect(readFeatureArrangement('iconsAndMockup01').hasTabs).toBe(false)
}

function growsTheTabsPanelRows() {
  expect(readFeatureArrangement('tabsMockup01').panelRows).toBe(3)
  expect(readFeatureArrangement('tabsMockup02').panelRows).toBe(4)
  expect(readFeatureArrangement('tabsMockup04').panelRows).toBe(2)
}

function givesIntegrationsOnlyToIntegrationIcons() {
  const connected = FEATURE_DESIGNS.filter(function hasHub(design) {
    return readFeatureArrangement(design).hasIntegrations
  })

  expect(connected).toHaveLength(4)
  expect(readFeatureArrangement('integrationIcons03').columns).toBe(4)
  expect(readFeatureArrangement('simpleIcons01').hasIntegrations).toBe(false)
}

function movesTheMockupAcrossTheEightDesigns() {
  expect(readFeatureArrangement('iconsAndMockup01').mockupSide).toBe('right')
  expect(readFeatureArrangement('iconsAndMockup02').mockupSide).toBe('left')
  expect(readFeatureArrangement('centerMockup01').mockupSide).toBe('center')
  expect(readFeatureArrangement('largeScreenMockup01').mockupSide).toBe('below')
}

function throwsForAnUnknownDesign() {
  const unknown = 'notADesign' as FeatureDesign

  expect(function readUnknown() {
    readFeatureDesign(unknown)
  }).toThrowError('Unknown features design: notADesign')
}

function describeFeatureDesigns() {
  test('lists forty six unique designs', listsFortySixUniqueDesigns)
  test('resolves every design to a family', resolvesEveryDesignToAFamily)
  test('matches the brief family counts', matchesTheBriefFamilyCounts)
  test('marks only the brand icons as brand', marksOnlyTheBrandIconsAsBrand)
  test('reads the number from the design name', readsTheNumberFromTheDesignName)
  test('alternates the first four rows', alternatesTheFirstFourRows)
  test('gives tabs only to tabs mockups', givesTabsOnlyToTabsMockups)
  test('grows the tabs panel rows', growsTheTabsPanelRows)
  test(
    'gives integrations only to integration icons',
    givesIntegrationsOnlyToIntegrationIcons,
  )
  test(
    'moves the mockup across the eight designs',
    movesTheMockupAcrossTheEightDesigns,
  )
  test('throws for an unknown design', throwsForAnUnknownDesign)
}

describe('marketing features designs', describeFeatureDesigns)
