import { describe, expect, test } from 'vitest'

import {
  BLOG_POST_LAYOUTS,
  type BlogPostLayout,
  pickBlogPostShape,
} from './marketing-blog-post-pages'

function picksHeroCoverForCentered() {
  const shape = pickBlogPostShape('centered')

  expect(shape.cover).toBe('hero')
  expect(shape.column).toBe('narrow')
  expect(shape.rail).toBe(false)
}

function hidesTheCoverForMinimal() {
  const shape = pickBlogPostShape('minimal')

  expect(shape.cover).toBe('none')
  expect(shape.quote).toBe(false)
}

function splitsTheCoverForHeroSplit() {
  const shape = pickBlogPostShape('heroSplit')

  expect(shape.cover).toBe('split')
  expect(shape.rail).toBe(false)
}

function addsTheRailForSidebar() {
  const shape = pickBlogPostShape('sidebar')

  expect(shape.rail).toBe(true)
  expect(shape.cover).toBe('hero')
}

function bandsTheCoverForWideCover() {
  const shape = pickBlogPostShape('wideCover')

  expect(shape.cover).toBe('band')
}

function cardsTheCoverForCardCover() {
  const shape = pickBlogPostShape('cardCover')

  expect(shape.cover).toBe('card')
}

function leadsWithAQuoteForQuoteLead() {
  const shape = pickBlogPostShape('quoteLead')

  expect(shape.quote).toBe(true)
  expect(shape.cover).toBe('inset')
}

function usesTheBrandToneForBranded() {
  const shape = pickBlogPostShape('branded')

  expect(shape.tone).toBe('brand')
}

function widensTheColumnForLongForm() {
  const shape = pickBlogPostShape('longForm')

  expect(shape.column).toBe('wide')
}

function hasAShape(layout: BlogPostLayout) {
  const shape = pickBlogPostShape(layout)

  return shape != null
}

function listsTenUniqueLayouts() {
  const uniqueLayouts = new Set(BLOG_POST_LAYOUTS)

  expect(BLOG_POST_LAYOUTS).toHaveLength(10)
  expect(uniqueLayouts.size).toBe(10)
  expect(BLOG_POST_LAYOUTS.every(hasAShape)).toBe(true)
}

function describePickBlogPostShape() {
  test('places a hero cover in the centered page', picksHeroCoverForCentered)
  test('hides the cover in the minimal page', hidesTheCoverForMinimal)
  test('splits the cover in the hero page', splitsTheCoverForHeroSplit)
  test('adds a rail in the sidebar page', addsTheRailForSidebar)
  test('bands the cover in the wide page', bandsTheCoverForWideCover)
  test('cards the cover in the card page', cardsTheCoverForCardCover)
  test('leads with a quote in the quote page', leadsWithAQuoteForQuoteLead)
  test('uses the brand tone in the branded page', usesTheBrandToneForBranded)
  test('widens the column in the long-form page', widensTheColumnForLongForm)
}

function describeBlogPostLayouts() {
  test('lists every layout exactly once', listsTenUniqueLayouts)
}

describe('pickBlogPostShape', describePickBlogPostShape)
describe('BLOG_POST_LAYOUTS', describeBlogPostLayouts)
