import { describe, expect, test, vi } from 'vitest'

import { pressButton } from '../press-button'
import {
  type BlogDesignFamily,
  type MarketingBlogLayout,
  MarketingBlogSections,
  pickBlogDesignFamily,
  pickCarouselWindow,
  pickNextCarouselIndex,
} from './marketing-blog-sections'

function groupsFeaturedPostDesigns() {
  expect(pickBlogDesignFamily('featuredPost01')).toBe('featuredPost')
  expect(pickBlogDesignFamily('featuredPost04')).toBe('featuredPost')
}

function groupsEveryOtherDesignFamily() {
  const designs: readonly MarketingBlogLayout[] = [
    'simple01',
    'sidebar02',
    'alternative04',
    'leftAligned02',
    'centered02',
    'split01',
    'carousel02',
  ]
  const expected: readonly BlogDesignFamily[] = [
    'simple',
    'sidebar',
    'alternative',
    'leftAligned',
    'centered',
    'split',
    'carousel',
  ]
  const actual = designs.map(pickBlogDesignFamily)

  expect(actual).toEqual(expected)
}

function stepsTheCarouselForwardAndWraps() {
  expect(pickNextCarouselIndex(0, 6, 'next')).toBe(1)
  expect(pickNextCarouselIndex(5, 6, 'next')).toBe(0)
}

function stepsTheCarouselBackwardAndWraps() {
  expect(pickNextCarouselIndex(3, 6, 'previous')).toBe(2)
  expect(pickNextCarouselIndex(0, 6, 'previous')).toBe(5)
}

function keepsAnEmptyCarouselAtZero() {
  expect(pickNextCarouselIndex(4, 0, 'next')).toBe(0)
  expect(pickNextCarouselIndex(4, 0, 'previous')).toBe(0)
}

function returnsTwoPostsSideBySide() {
  const posts = ['first', 'second', 'third', 'fourth']

  const window = pickCarouselWindow(posts, 0, 2)

  expect(window).toEqual(['first', 'second'])
}

function wrapsTheCarouselWindowPastTheEnd() {
  const posts = ['first', 'second', 'third', 'fourth', 'fifth']

  const window = pickCarouselWindow(posts, 3, 3)

  expect(window).toEqual(['fourth', 'fifth', 'first'])
}

function returnsNoPostsForAnEmptyCarousel() {
  const window = pickCarouselWindow([], 0, 2)

  expect(window).toEqual([])
}

function describePickBlogDesignFamily() {
  test('groups the featured post designs', groupsFeaturedPostDesigns)
  test('groups every other design family', groupsEveryOtherDesignFamily)
}

function describePickNextCarouselIndex() {
  test('steps forward and wraps at the end', stepsTheCarouselForwardAndWraps)
  test(
    'steps backward and wraps at the start',
    stepsTheCarouselBackwardAndWraps,
  )
  test('keeps an empty carousel at zero', keepsAnEmptyCarouselAtZero)
}

function describePickCarouselWindow() {
  test('returns two posts side by side', returnsTwoPostsSideBySide)
  test('wraps the window past the end', wrapsTheCarouselWindowPastTheEnd)
  test(
    'returns no posts for an empty carousel',
    returnsNoPostsForAnEmptyCarousel,
  )
}

function tellsTheAppWhenTheMainButtonIsPressed() {
  const onPrimaryPress = vi.fn()
  const copy = {
    eyebrow: 'Journal',
    heading: 'Plain words',
    description: 'Short reads.',
    primaryAction: 'Read the journal',
    secondaryAction: 'Topics',
    featuredLabel: 'Featured',
    latestLabel: 'Latest',
    popularLabel: 'Most read',
    readLabel: 'Read article',
    allPostsLabel: 'All articles',
    previousLabel: 'Previous',
    nextLabel: 'Next',
    posts: [],
  }
  const section = MarketingBlogSections({
    copy,
    layout: 'simple02',
    onPrimaryPress,
  })

  pressButton(section, 'Read the journal')

  expect(onPrimaryPress).toHaveBeenCalledOnce()
}

test(
  'tells the app when the main button is pressed',
  tellsTheAppWhenTheMainButtonIsPressed,
)

describe('pickBlogDesignFamily', describePickBlogDesignFamily)
describe('pickNextCarouselIndex', describePickNextCarouselIndex)
describe('pickCarouselWindow', describePickCarouselWindow)
