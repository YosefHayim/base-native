export interface OrderSummaryPriceWords {
  subtotal: string
  delivery: string
  tax: string
  total: string
  free: string
  notKnownYet: string
  taxIncluded: string
  countPieces: (pieces: number) => string
}

export interface OrderSummaryWords extends OrderSummaryPriceWords {
  title: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    orderSummary: OrderSummaryWords
  }
}

export const englishOrderSummaryWords = {
  title: 'Your order',
  subtotal: 'Subtotal',
  delivery: 'Delivery',
  tax: 'Tax',
  total: 'Total',
  free: 'Free',
  notKnownYet: 'Next step',
  taxIncluded: 'Includes tax of',
  countPieces: function countInEnglish(pieces: number) {
    if (pieces == 1) {
      return '1 item'
    }

    return `${pieces} items`
  },
}
