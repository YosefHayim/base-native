// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    priceRange: typeof englishWords
  }
}

export const englishWords = {
  lowestPrice: 'Lowest price',
  highestPrice: 'Highest price',
}
