import { describe, expect, test } from 'vitest'

import {
  type MarketingBlogPost,
  pickFeaturePost,
  selectBlogPosts,
} from './marketing-blog-listing-pages'

const posts = [
  {
    author: 'Mira Cole',
    category: 'Craft',
    coverLabel: 'Cedar boards',
    date: '12 Nov 2026',
    excerpt: 'Boards and joints for outdoor work.',
    id: 'cedar',
    isFeatured: true,
    readTime: '6 min read',
    title: 'Building with cedar',
  },
  {
    author: 'Jonah Hale',
    category: 'Materials',
    coverLabel: 'Flax bundles',
    date: '06 Nov 2026',
    excerpt: 'Fibre back in tool bags.',
    id: 'flax',
    readTime: '4 min read',
    title: 'The quiet return of flax',
  },
  {
    author: 'Ada Voss',
    category: 'Craft',
    coverLabel: 'Felt rolls',
    date: '29 Oct 2026',
    excerpt: 'Soft panels without sewing.',
    id: 'wool',
    readTime: '5 min read',
    title: 'Wool felt',
  },
] satisfies readonly MarketingBlogPost[]

function readIds(selected: readonly MarketingBlogPost[]): string[] {
  return selected.map(function readPostId(post) {
    return post.id
  })
}

function returnsEveryPostWithoutAFilter() {
  const selected = selectBlogPosts(posts, null, '')

  expect(selected).toEqual(posts)
}

function returnsOnlyPostsInTheChosenCategory() {
  const selected = selectBlogPosts(posts, 'Craft', '')

  expect(readIds(selected)).toEqual(['cedar', 'wool'])
}

function trimsAndIgnoresCaseInTheQuery() {
  const selected = selectBlogPosts(posts, null, '  FIBRE  ')

  expect(readIds(selected)).toEqual(['flax'])
}

function combinesTheCategoryAndTheQuery() {
  const selected = selectBlogPosts(posts, 'Craft', 'felt')

  expect(readIds(selected)).toEqual(['wool'])
  expect(readIds(selectBlogPosts(posts, 'Materials', 'felt'))).toEqual([])
}

function returnsTheFlaggedFeature() {
  const featured = pickFeaturePost(posts)

  expect(featured?.id).toBe('cedar')
}

function fallsBackToTheFirstPost() {
  const featured = pickFeaturePost(posts.slice(1))

  expect(featured?.id).toBe('flax')
}

function returnsNullForAnEmptyFeed() {
  expect(pickFeaturePost([])).toBeNull()
}

function describeSelectBlogPosts() {
  test('returns every post without a filter', returnsEveryPostWithoutAFilter)
  test(
    'returns only posts in the chosen category',
    returnsOnlyPostsInTheChosenCategory,
  )
  test('trims and ignores case in the query', trimsAndIgnoresCaseInTheQuery)
  test('combines the category and the query', combinesTheCategoryAndTheQuery)
}

function describePickFeaturePost() {
  test('returns the flagged feature', returnsTheFlaggedFeature)
  test('falls back to the first post', fallsBackToTheFirstPost)
  test('returns null for an empty feed', returnsNullForAnEmptyFeed)
}

describe('selectBlogPosts', describeSelectBlogPosts)
describe('pickFeaturePost', describePickFeaturePost)
