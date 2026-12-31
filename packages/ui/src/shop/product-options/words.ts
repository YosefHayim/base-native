// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    productOptions: ProductOptionsWords
  }
}

// Words in braces become the real name, number or amount.
export interface ProductOptionsWords {
  sizeHelp: string
  from: string
  notChosen: string
  inStock: string
  fewLeft: string
  soldOut: string
  notMade: string
  takeInstead: string
  tellMe: string
  willTell: string
  soldOutValue: string
  notMadeValue: string
  valueSoldOut: string
  valueNotMade: string
}

export const englishProductOptionsWords = {
  sizeHelp: 'Size help',
  // The lowest price, until everything is chosen.
  from: 'From {price}',
  notChosen: '{option} not chosen yet',
  inStock: 'In stock',
  fewLeft: 'Only {count} left',
  // Such as "Moss, 43 is sold out".
  soldOut: '{choice} is sold out',
  notMade: "{choice} isn't made",
  takeInstead: 'Take {choice}',
  tellMe: "Tell me when it's back",
  willTell: "We'll tell you when it's back",
  // Under the name of a value in a card.
  soldOutValue: 'Sold out like this',
  notMadeValue: "Isn't made like this",
  // Only heard, with a screen reader.
  valueSoldOut: '{value}, sold out',
  valueNotMade: "{value}, isn't made like this",
}
