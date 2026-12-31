import type { SharedWords } from '../../design/language'

export interface ReturnItemsWords extends Pick<SharedWords, 'tryAgain'> {
  pickItems: string
  staysTitle: string
  empty: string
  until: (day: string) => string
  lastDay: string
  ended: (day: string) => string
  returned: string
  partlyReturned: (returned: number, quantity: number) => string
  howMany: (most: number) => string
  reason: string
  note: string
  addPhoto: string
  photoHint: string
  quantityMissing: string
  reasonMissing: string
  noteMissing: string
  photoMissing: string
  photoUploading: string
  refund: string
  refundMissing: string
  itemsTotal: string
  bonus: string
  fee: string
  total: string
  sendRequest: string
  pickFirst: string
  missing: (count: number) => string
  failed: string
  sent: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    returnItems: ReturnItemsWords
  }
}

export const englishReturnItemsWords = {
  pickItems: 'What goes back?',
  staysTitle: 'Can’t go back',
  empty: 'Nothing in this order can go back',
  until(day: string) {
    return `Until ${day}`
  },
  lastDay: 'Today is the last day',
  ended(day: string) {
    return `The last day was ${day}`
  },
  returned: 'Already returned',
  partlyReturned(returned: number, quantity: number) {
    return `${returned} of ${quantity} already returned`
  },
  howMany(most: number) {
    return `How many of the ${most}?`
  },
  reason: 'Why?',
  note: 'What is wrong with it?',
  addPhoto: 'Add a photo',
  photoHint: 'Show what is wrong with it',
  quantityMissing: 'Write how many',
  reasonMissing: 'Choose a reason',
  noteMissing: 'Write a few words',
  photoMissing: 'Add at least one photo',
  photoUploading: 'Wait until the photo is there',
  refund: 'How do you want your money back?',
  refundMissing: 'Choose how you get your money back',
  itemsTotal: 'Items',
  bonus: 'Extra from the shop',
  fee: 'Return fee',
  // The shop looks at the items first.
  total: 'Expected refund',
  sendRequest: 'Send request',
  pickFirst: 'Pick an item first',
  missing(count: number) {
    if (count == 1) {
      return '1 answer is missing'
    }

    return `${count} answers are missing`
  },
  failed: 'It was not sent',
  sent: 'Request sent',
}
