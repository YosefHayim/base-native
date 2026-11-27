import { describe, expect, test } from 'vitest'

import {
  isBrandCtaDesign,
  pickCtaArrangement,
  pickCtaMockupVariant,
  pickCtaPanelVariant,
} from './marketing-cta-sections'

function recognizesBrandDesigns() {
  expect(isBrandCtaDesign('centeredBrand')).toBe(true)
  expect(isBrandCtaDesign('logosBrand02')).toBe(true)
  expect(isBrandCtaDesign('verticalCardBrand')).toBe(true)
}

function leavesDefaultDesignsUnbranded() {
  expect(isBrandCtaDesign('simpleCentered')).toBe(false)
  expect(isBrandCtaDesign('splitImageQuote04')).toBe(false)
  expect(isBrandCtaDesign('abstractImages')).toBe(false)
}

function describeIsBrandCtaDesign() {
  test('recognizes the brand designs', recognizesBrandDesigns)
  test('leaves the default designs unbranded', leavesDefaultDesignsUnbranded)
}

describe('isBrandCtaDesign', describeIsBrandCtaDesign)

function groupsTextAndLogoDesigns() {
  expect(pickCtaArrangement('simpleLeft')).toBe('simple')
  expect(pickCtaArrangement('simpleLogos02')).toBe('logos')
  expect(pickCtaArrangement('logosBrand01')).toBe('logos')
}

function groupsImageAndQuoteDesigns() {
  expect(pickCtaArrangement('splitImage04')).toBe('split')
  expect(pickCtaArrangement('splitImageQuote03')).toBe('quote')
}

function groupsMockupAndCardDesigns() {
  expect(pickCtaArrangement('iphoneMockup02')).toBe('phone')
  expect(pickCtaArrangement('screenMockup04')).toBe('screen')
  expect(pickCtaArrangement('abstractImagesBrand')).toBe('abstract')
  expect(pickCtaArrangement('verticalCardBrand')).toBe('card')
}

function describePickCtaArrangement() {
  test('groups the text and logo designs', groupsTextAndLogoDesigns)
  test('groups the image and quote designs', groupsImageAndQuoteDesigns)
  test('groups the mockup and card designs', groupsMockupAndCardDesigns)
}

describe('pickCtaArrangement', describePickCtaArrangement)

function givesEachSplitDesignItsOwnPanel() {
  expect(pickCtaPanelVariant('splitImage01')).toBe('band')
  expect(pickCtaPanelVariant('splitImage02')).toBe('frame')
  expect(pickCtaPanelVariant('splitImage03')).toBe('stack')
  expect(pickCtaPanelVariant('splitImage04')).toBe('tile')
}

function keepsQuotePanelsInStepWithTheirSplits() {
  expect(pickCtaPanelVariant('splitImageQuote01')).toBe('band')
  expect(pickCtaPanelVariant('splitImageQuote02')).toBe('frame')
  expect(pickCtaPanelVariant('splitImageQuote03')).toBe('stack')
  expect(pickCtaPanelVariant('splitImageQuote04')).toBe('tile')
}

function usesAFrameOutsideTheSplitFamilies() {
  expect(pickCtaPanelVariant('simpleCentered')).toBe('frame')
  expect(pickCtaPanelVariant('iphoneMockup04')).toBe('frame')
}

function describePickCtaPanelVariant() {
  test(
    'gives each split design its own panel',
    givesEachSplitDesignItsOwnPanel,
  )
  test(
    'keeps quote panels in step with their splits',
    keepsQuotePanelsInStepWithTheirSplits,
  )
  test(
    'uses a frame outside the split families',
    usesAFrameOutsideTheSplitFamilies,
  )
}

describe('pickCtaPanelVariant', describePickCtaPanelVariant)

function givesEachPhoneDesignItsOwnScreen() {
  expect(pickCtaMockupVariant('iphoneMockup01')).toBe('callout')
  expect(pickCtaMockupVariant('iphoneMockup02')).toBe('checklist')
  expect(pickCtaMockupVariant('iphoneMockup03')).toBe('chart')
  expect(pickCtaMockupVariant('iphoneMockup04')).toBe('feed')
}

function givesEachScreenDesignItsOwnContent() {
  expect(pickCtaMockupVariant('screenMockup01')).toBe('dashboard')
  expect(pickCtaMockupVariant('screenMockup02')).toBe('editor')
  expect(pickCtaMockupVariant('screenMockup03')).toBe('table')
  expect(pickCtaMockupVariant('screenMockup04')).toBe('gallery')
}

function describePickCtaMockupVariant() {
  test(
    'gives each phone design its own screen',
    givesEachPhoneDesignItsOwnScreen,
  )
  test(
    'gives each screen design its own content',
    givesEachScreenDesignItsOwnContent,
  )
}

describe('pickCtaMockupVariant', describePickCtaMockupVariant)
