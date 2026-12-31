import type { SharedWords } from '../../design/language'

export interface PayInPartsWords extends Pick<SharedWords, 'tryAgain'> {
  leftToPay: string
  allPaid: string
  empty: string
  paidOf: (paid: string, total: string) => string
  // Without a day the app only knows that it is paid.
  paid: string
  paidOn: (day: string) => string
  paidEarly: (day: string) => string
  processing: string
  refunded: string
  refundedInAll: (amount: string) => string
  hasFee: (fee: string) => string
  feesInAll: (fees: string) => string
  failed: string
  late: (days: number) => string
  next: string
  dueIn: (days: number) => string
  pay: string
  showAll: (count: number) => string
  showFewer: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    payInParts: PayInPartsWords
  }
}

export const englishPayInPartsWords = {
  leftToPay: 'Left to pay',
  allPaid: 'All paid',
  empty: 'No payments yet',
  paidOf(paid: string, total: string) {
    return `${paid} of ${total} paid`
  },
  paid: 'Paid',
  paidOn(day: string) {
    return `Paid ${day}`
  },
  paidEarly(day: string) {
    return `Paid early, ${day}`
  },
  processing: 'On its way',
  refunded: 'Refunded',
  refundedInAll(amount: string) {
    return `${amount} refunded`
  },
  hasFee(fee: string) {
    return `With a fee of ${fee}`
  },
  feesInAll(fees: string) {
    return `With ${fees} in fees`
  },
  failed: 'Didn’t go through',
  late(days: number) {
    if (days == 1) {
      return '1 day late'
    }

    return `${days} days late`
  },
  // While the day of the device isn't known yet.
  next: 'Next payment',
  dueIn(days: number) {
    if (days == 0) {
      return 'Due today'
    }

    if (days == 1) {
      return 'Due tomorrow'
    }

    return `Due in ${days} days`
  },
  pay: 'Pay now',
  showAll(count: number) {
    return `Show all ${count} payments`
  },
  showFewer: 'Show fewer',
}
