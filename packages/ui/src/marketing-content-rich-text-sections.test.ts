import { describe, expect, test, vi } from 'vitest'

import { pressButton } from '../press-button'
import {
  MARKETING_CONTENT_VARIANTS,
  MarketingContentSection,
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

function tellsTheAppWhenTheMainButtonIsPressed() {
  const onPrimaryPress = vi.fn()
  const content = {
    eyebrow: 'Notes',
    title: 'The week view',
    summary: 'One screen.',
    imageLabel: 'Week view',
    imageCaption: 'The week view',
    authorLabel: 'Lena',
    publishedLabel: '8 Feb 2027',
    readingTimeLabel: '4 min',
    noteLabel: 'Note',
    paragraphs: [],
    bullets: [],
    quoteText: 'Calm.',
    quoteSource: 'Lena',
    primaryActionLabel: 'Open week view',
    secondaryActionLabel: 'Read the guide',
    contentsTitle: 'Contents',
    relatedTitle: 'Related',
    links: [],
    blocks: [],
  }
  const section = MarketingContentSection({
    content,
    onPrimaryPress,
    variant: 'simple05',
  })

  pressButton(section, 'Open week view')

  expect(onPrimaryPress).toHaveBeenCalledOnce()
}

test(
  'tells the app when the main button is pressed',
  tellsTheAppWhenTheMainButtonIsPressed,
)

describe('marketing content section layouts', describesLayoutTable)
