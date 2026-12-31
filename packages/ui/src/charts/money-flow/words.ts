// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    moneyFlow: MoneyFlowWords
  }
}

export interface MoneyFlowWords {
  moneyIn: string
  moneyOut: string
  leftOver: string
  missing: string
  ofEverything: string
  // Beside the amounts that are left over and missing.
  moreIn: string
  moreOut: string
  empty: string
  // Under a cost below zero, which is money that came back.
  cameBack: string
  // Under income below zero.
  wentBack: string
  others: (count: number) => string
}

export const englishWords = {
  moneyIn: 'Money in',
  moneyOut: 'Money out',
  leftOver: 'Left over',
  missing: 'Missing',
  ofEverything: 'of everything',
  // Beside the amounts that are left over and missing.
  moreIn: 'more in than out',
  moreOut: 'more out than in',
  empty: 'No money in or out yet',
  // Under a cost below zero, which is money that came back.
  cameBack: 'This cost is below zero, so it counts as money in',
  // Under income below zero.
  wentBack: 'This income is below zero, so it counts as money out',
  others(count: number) {
    return `${count} others`
  },
}
