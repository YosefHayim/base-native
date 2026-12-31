// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    priceTug: typeof englishWords
  }
}

export const englishWords = {
  yourOffer: 'You offer',
  theirAsk: 'They ask',
  likely: 'Likely',
  // Only heard, with a screen reader.
  price: 'Price',
}
