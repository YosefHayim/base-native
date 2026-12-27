export type StarCount = 1 | 2 | 3 | 4 | 5

export const STAR_COUNTS: readonly StarCount[] = [5, 4, 3, 2, 1]

// How many people gave each number of stars.
export type ReviewCounts = Readonly<Record<StarCount, number>>

export interface ReviewTopic {
  id: string
  // The word as people write it, such as "glaze".
  label: string
  // How many reviews have it, and how many of those are happy.
  count: number
  happyCount: number
}

export interface ReviewFilter {
  stars: StarCount | null
  topicId: string | null
}

export const NO_REVIEW_FILTER: ReviewFilter = { stars: null, topicId: null }

export interface ReviewSum {
  total: number
  average: number
}

export function sumReviews(counts: ReviewCounts): ReviewSum {
  let total = 0
  let allStars = 0

  for (const stars of STAR_COUNTS) {
    total += counts[stars]
    allStars += counts[stars] * stars
  }

  if (total == 0) {
    return { total, average: 0 }
  }

  return { total, average: allStars / total }
}

// A 5.0 is only for something that everybody gave five stars.
export function roundAverage(average: number): number {
  const rounded = Math.round(average * 10) / 10

  if (rounded == 5 && average < 5) {
    return 4.9
  }

  return rounded
}

// Any shorter, and the round ends of the bar don't fit.
const LEAST_BAR_PERCENT = 4

// One review among thousands still shows.
export function readBarPercent(count: number, total: number): number {
  if (count == 0 || total == 0) {
    return 0
  }

  return Math.max((count / total) * 100, LEAST_BAR_PERCENT)
}

export function readHappyPercent({ count, happyCount }: ReviewTopic): number {
  if (count == 0) {
    return 0
  }

  return Math.round((happyCount / count) * 100)
}

// The same one again shows all reviews.
export function toggleStars(
  filter: ReviewFilter,
  stars: StarCount,
): ReviewFilter {
  if (filter.stars == stars) {
    return { ...filter, stars: null }
  }

  return { ...filter, stars }
}

export function toggleTopic(
  filter: ReviewFilter,
  topicId: string,
): ReviewFilter {
  if (filter.topicId == topicId) {
    return { ...filter, topicId: null }
  }

  return { ...filter, topicId }
}

export function isFiltering({ stars, topicId }: ReviewFilter): boolean {
  return stars != null || topicId != null
}

interface FilteredReviews {
  filter: ReviewFilter
  counts: ReviewCounts
  topics: readonly ReviewTopic[]
}

// How many reviews the filter leaves. Stars and a word together only the app
// can count, so then it is null.
export function countFiltered({
  filter,
  counts,
  topics,
}: FilteredReviews): number | null {
  if (filter.stars != null && filter.topicId != null) {
    return null
  }

  if (filter.stars != null) {
    return counts[filter.stars]
  }

  const chosenTopic = topics.find(function isChosen(topic) {
    return topic.id == filter.topicId
  })

  if (chosenTopic != null) {
    return chosenTopic.count
  }

  return sumReviews(counts).total
}
