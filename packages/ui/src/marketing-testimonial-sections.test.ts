import { describe, expect, test, vi } from 'vitest'

import { pressButton } from '../press-button'
import {
  MarketingTestimonials,
  readTestimonialCount,
  readVariantTone,
  selectTestimonials,
  type TestimonialEntry,
} from './marketing-testimonial-sections'

function makeEntry(name: string): TestimonialEntry {
  return {
    company: 'Harbor',
    id: name,
    initials: name.slice(0, 2),
    name,
    quote: `A note from ${name}`,
    rating: 5,
    role: 'Lead',
  }
}

function readName(entry: TestimonialEntry): string {
  return entry.name
}

function centeredUsesOneEntry() {
  const count = readTestimonialCount('centered01')

  expect(count).toBe(1)
}

function splitImageCardUsesOneEntry() {
  const count = readTestimonialCount('splitImageCard')

  expect(count).toBe(1)
}

function caseStudyUsesTwoEntries() {
  const count = readTestimonialCount('caseStudyCards')

  expect(count).toBe(2)
}

function socialGridUsesThreeEntries() {
  const count = readTestimonialCount('socialCards01')

  expect(count).toBe(3)
}

function brandedSocialGridUsesThreeEntries() {
  const count = readTestimonialCount('brandedSocialCards03')

  expect(count).toBe(3)
}

function brandedVariantsUseBrandTone() {
  const tone = readVariantTone('brandedSplitImageCard')

  expect(tone).toBe('brand')
}

function plainVariantsUsePlainTone() {
  const tone = readVariantTone('glassCards02')

  expect(tone).toBe('default')
}

function selectionKeepsTheFirstEntriesInOrder() {
  const entries = [makeEntry('Ada'), makeEntry('Bo'), makeEntry('Cy')]

  const chosen = selectTestimonials('glassCards01', entries)

  expect(chosen.map(readName)).toEqual(['Ada', 'Bo', 'Cy'])
}

function selectionStopsAtTheVariantLimit() {
  const entries = [
    makeEntry('Ada'),
    makeEntry('Bo'),
    makeEntry('Cy'),
    makeEntry('Di'),
  ]

  const chosen = selectTestimonials('socialCards02', entries)

  expect(chosen).toHaveLength(2)
}

function selectionKeepsASingleEntryForACard() {
  const entries = [makeEntry('Ada'), makeEntry('Bo')]

  const chosen = selectTestimonials('standardCard', entries)

  expect(chosen).toEqual([entries[0]])
}

function selectionReturnsNothingForNoEntries() {
  const chosen = selectTestimonials('centered02', [])

  expect(chosen).toEqual([])
}

function describeReadTestimonialCount() {
  test('centered designs show one entry', centeredUsesOneEntry)
  test('a split image card shows one entry', splitImageCardUsesOneEntry)
  test('case study cards show two entries', caseStudyUsesTwoEntries)
  test('social cards show three entries', socialGridUsesThreeEntries)
  test(
    'branded social cards show three entries',
    brandedSocialGridUsesThreeEntries,
  )
}

function describeReadVariantTone() {
  test('branded designs use the brand tone', brandedVariantsUseBrandTone)
  test('other designs use the plain tone', plainVariantsUsePlainTone)
}

function describeSelectTestimonials() {
  test('keeps the first entries in order', selectionKeepsTheFirstEntriesInOrder)
  test('stops at the variant limit', selectionStopsAtTheVariantLimit)
  test('keeps one entry for a card', selectionKeepsASingleEntryForACard)
  test(
    'returns nothing when there are no entries',
    selectionReturnsNothingForNoEntries,
  )
}

// The stars need a real renderer, and they have no part in pressing the button.
function drawNothing() {
  return null
}

function hideRatingStars() {
  return { RatingStars: drawNothing }
}

vi.mock('./rating-stars', hideRatingStars)

function tellsTheAppWhenTheMainButtonIsPressed() {
  const onPrimaryPress = vi.fn()
  const copy = {
    eyebrow: 'Stories',
    headline: 'Trusted by teams',
    description: 'Real words.',
    visualLabel: 'Portrait',
    logoLabel: 'Harbor',
    ratingLabel: '5 out of 5',
    actionLabel: 'Read more stories',
    metric: '42%',
    metricLabel: 'faster',
  }
  const section = MarketingTestimonials({
    copy,
    entries: [makeEntry('Ada Chen')],
    onPrimaryPress,
    layout: 'centered03',
  })

  pressButton(section, 'Read more stories')

  expect(onPrimaryPress).toHaveBeenCalledOnce()
}

test(
  'tells the app when the main button is pressed',
  tellsTheAppWhenTheMainButtonIsPressed,
)

describe('readTestimonialCount', describeReadTestimonialCount)
describe('readVariantTone', describeReadVariantTone)
describe('selectTestimonials', describeSelectTestimonials)
