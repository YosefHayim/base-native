// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    reviewSummary: ReviewSummaryWords
  }
}

// Words in braces become the real name, number or amount. Words that change with
// a number are functions, because languages count in different ways.
export interface ReviewSummaryWords {
  reviews: (count: number) => string
  averageStars: string
  starsRow: (stars: number, reviews: string) => string
  mentions: string
  mentionsNote: string
  topicSpoken: string
  withStars: (stars: number) => string
  withTopic: string
  happyShare: string
  showAll: string
  helpfulGood: string
  helpfulCritical: string
  foundHelpful: (count: string) => string
  noReviews: string
  noReviewsNote: string
}

export const englishReviewSummaryWords = {
  // {count} is the number as the reader's country writes it.
  reviews(count: number) {
    if (count == 1) {
      return '{count} review'
    }

    return '{count} reviews'
  },
  mentions: 'What people mention',
  mentionsNote: 'The line shows how many of them are happy.',
  // After the number of reviews: "41 reviews with 2 stars".
  withStars(stars: number) {
    if (stars == 1) {
      return 'with 1 star'
    }

    return `with ${stars} stars`
  },
  withTopic: 'about {topic}',
  happyShare: '{percent} of them happy',
  showAll: 'Show all',
  helpfulGood: 'Most helpful praise',
  helpfulCritical: 'Most helpful criticism',
  foundHelpful(count: string) {
    return `${count} found this helpful`
  },
  noReviews: 'No reviews yet',
  noReviewsNote: 'The first one appears here.',
  // Only heard, with a screen reader.
  averageStars: '{average} out of 5 stars',
  starsRow(stars: number, reviews: string) {
    if (stars == 1) {
      return `1 star, ${reviews}`
    }

    return `${stars} stars, ${reviews}`
  },
  topicSpoken: '{topic}, {reviews}, {percent} of them happy',
}
