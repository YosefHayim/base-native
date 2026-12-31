export interface RatingStarsWords {
  rating: string
  starsGiven: (rating: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    ratingStars: RatingStarsWords
  }
}

export const englishRatingStarsWords = {
  // Only heard, with a screen reader.
  rating: 'Rating',
  starsGiven(rating: number) {
    return `${rating} of 5 stars`
  },
}
