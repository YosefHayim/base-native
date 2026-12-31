export interface DeepCarouselWords {
  position: (cardNumber: number, count: number) => string
  previous: string
  next: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    deepCarousel: DeepCarouselWords
  }
}

export const englishDeepCarouselWords: DeepCarouselWords = {
  position(cardNumber, count) {
    return `${cardNumber} of ${count}`
  },
  // Only heard, with a screen reader.
  previous: 'Previous card',
  next: 'Next card',
}
