// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    cardWallet: CardWalletWords
  }
}

export interface CardWalletWords {
  putBack: string
}

export const englishWords = {
  putBack: 'Put back',
}
