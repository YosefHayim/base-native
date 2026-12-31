export interface GiftCardWords {
  giftCard: string
  open: string
  // On the foil over the code.
  scratchForCode: string
  showCode: string
  empty: string
  forName: (name: string) => string
  fromName: (name: string) => string
  leftOf: (amount: string) => string
  until: (day: string) => string
  ended: (day: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    giftCard: GiftCardWords
  }
}

export const englishGiftCardWords = {
  giftCard: 'Gift card',
  open: 'Open',
  scratchForCode: 'Scratch here',
  showCode: 'Show code',
  empty: 'Nothing left',
  forName(name: string) {
    return `For ${name}`
  },
  fromName(name: string) {
    return `From ${name}`
  },
  leftOf(amount: string) {
    return `left of ${amount}`
  },
  until(day: string) {
    return `Until ${day}`
  },
  ended(day: string) {
    return `Ended ${day}`
  },
}
