import { describe, expect, it } from 'vitest'

import {
  countFiltered,
  isFiltering,
  NO_REVIEW_FILTER,
  readBarPercent,
  readHappyPercent,
  roundAverage,
  sumReviews,
  toggleStars,
  toggleTopic,
} from './review-summary-rules'

const counts = { 5: 6, 4: 2, 3: 1, 2: 0, 1: 1 }
const glaze = { id: 'glaze', label: 'glaze', count: 8, happyCount: 6 }

describe('review summary', function describeReviewSummary() {
  it('counts every review once and weighs its stars', function average() {
    expect(sumReviews(counts)).toEqual({ total: 10, average: 4.2 })
  })

  it('has no average without reviews', function noReviews() {
    const nothing = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }

    expect(sumReviews(nothing)).toEqual({ total: 0, average: 0 })
  })

  it('gives 5.0 only when everybody gave five stars', function honest() {
    expect(roundAverage(4.97)).toBe(4.9)
    expect(roundAverage(5)).toBe(5)
    expect(roundAverage(4.64)).toBe(4.6)
  })

  it('still shows one review among thousands', function smallBar() {
    expect(readBarPercent(1, 4000)).toBe(4)
    expect(readBarPercent(0, 4000)).toBe(0)
    expect(readBarPercent(5, 10)).toBe(50)
  })

  it('knows how many who use a word are happy', function happyShare() {
    expect(readHappyPercent(glaze)).toBe(75)
    expect(readHappyPercent({ ...glaze, count: 0, happyCount: 0 })).toBe(0)
  })

  it('takes a filter away when it is pressed again', function toggles() {
    const twoStars = toggleStars(NO_REVIEW_FILTER, 2)
    const both = toggleTopic(twoStars, 'glaze')

    expect(both).toEqual({ stars: 2, topicId: 'glaze' })
    expect(toggleStars(both, 2)).toEqual({ stars: null, topicId: 'glaze' })
    expect(isFiltering(toggleTopic(toggleStars(both, 2), 'glaze'))).toBe(false)
  })

  it('leaves stars and a word together to the app', function filtered() {
    const topics = [glaze]

    function count(stars: 1 | 5 | null, topicId: string | null) {
      return countFiltered({ filter: { stars, topicId }, counts, topics })
    }

    expect(count(5, null)).toBe(6)
    expect(count(null, 'glaze')).toBe(8)
    expect(count(null, null)).toBe(10)
    expect(count(1, 'glaze')).toBeNull()
  })
})
