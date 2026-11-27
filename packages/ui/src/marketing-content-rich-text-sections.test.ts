import { describe, expect, test } from 'vitest'

import {
  MARKETING_CONTENT_VARIANTS,
  type MarketingContentVariant,
  readContentLayout,
} from './marketing-content-rich-text-sections'

function listsAllTwentyTwoDesigns() {
  expect(MARKETING_CONTENT_VARIANTS).toHaveLength(22)
}

function hasNoLayout(variant: MarketingContentVariant) {
  return readContentLayout(variant) == null
}

function keepsEveryVariantInTheLayoutTable() {
  const missing = MARKETING_CONTENT_VARIANTS.filter(hasNoLayout)

  expect(missing).toEqual([])
}

function placesTheFirstLargeImageAboveTheCopy() {
  const layout = readContentLayout('largeImage01')

  expect(layout.arrangement).toBe('stack')
  expect(layout.imagePlacement).toBe('top')
  expect(layout.imageShape).toBe('wide')
}

function putsTheSecondSplitImageAfterTheCopy() {
  const layout = readContentLayout('splitImage02')

  expect(layout.arrangement).toBe('split')
  expect(layout.imagePlacement).toBe('end')
  expect(layout.surface).toBe('accent')
}

function setsTheFirstAlternativeImageBetweenTheParagraphs() {
  const layout = readContentLayout('alternative01')

  expect(layout.imagePlacement).toBe('middle')
  expect(layout.showQuote).toBe(true)
}

function givesThePlainSimpleDesignNoImage() {
  const layout = readContentLayout('simple')

  expect(layout.imagePlacement).toBe('none')
  expect(layout.isCompact).toBe(true)
  expect(layout.showMeta).toBe(false)
}

function givesTheFirstRichTextDesignAContentsAside() {
  const layout = readContentLayout('richText01')

  expect(layout.arrangement).toBe('article')
  expect(layout.showContents).toBe(true)
  expect(layout.showBlocks).toBe(true)
}

function givesTheSecondRichTextDesignACalloutButNoAside() {
  const layout = readContentLayout('richText02')

  expect(layout.arrangement).toBe('article')
  expect(layout.showContents).toBe(false)
  expect(layout.showCallout).toBe(true)
  expect(layout.showBlocks).toBe(true)
}

function describesLayoutTable() {
  test('lists all twenty two designs', listsAllTwentyTwoDesigns)
  test(
    'has a layout for every listed design',
    keepsEveryVariantInTheLayoutTable,
  )
  test(
    'places the first large image above the copy',
    placesTheFirstLargeImageAboveTheCopy,
  )
  test(
    'puts the second split image after the copy',
    putsTheSecondSplitImageAfterTheCopy,
  )
  test(
    'sets the first alternative image between the paragraphs',
    setsTheFirstAlternativeImageBetweenTheParagraphs,
  )
  test(
    'gives the plain simple design no image',
    givesThePlainSimpleDesignNoImage,
  )
  test(
    'gives the first rich text design a contents aside',
    givesTheFirstRichTextDesignAContentsAside,
  )
  test(
    'gives the second rich text design a callout but no aside',
    givesTheSecondRichTextDesignACalloutButNoAside,
  )
}

describe('marketing content section layouts', describesLayoutTable)
