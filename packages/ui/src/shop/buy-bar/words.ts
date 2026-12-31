export interface BuyBarWords {
  buy: string
  added: string
  soldOut: string
  tellMe: string
  // After somebody asked to hear about it.
  willTell: string
  // Something went wrong, such as no connection.
  failed: string
  cartHasAll: string
  onlyLeft: (count: number) => string
  limit: (count: number) => string
  each: (price: string) => string
  priceBefore: (price: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    buyBar: BuyBarWords
  }
}

export const englishBuyBarWords = {
  buy: 'Add to cart',
  added: 'Added',
  soldOut: 'Sold out',
  tellMe: "Tell me when it's back",
  willTell: "We'll tell you when it's back",
  failed: 'That did not work. Try again.',
  cartHasAll: 'Your cart has all you can get',
  onlyLeft(count: number) {
    return `Only ${count} left`
  },
  limit(count: number) {
    return `At most ${count} for each customer`
  },
  each(price: string) {
    return `${price} each`
  },
  // Only heard, with a screen reader.
  priceBefore(price: string) {
    return `Before ${price}`
  },
}
