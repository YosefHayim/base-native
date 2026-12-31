// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    couponField: CouponFieldWords
  }
}

export interface CouponFieldWords {
  // Over the field, unless it has its own label.
  couponCode: string
  add: string
  apply: string
  checking: string
  removeCode: (code: string) => string
  codeRemoved: (code: string) => string
  wrong: string
  expired: string
  // The check itself did not work, such as without a connection.
  failed: string
  savings: (amount: string) => string
}

export const englishCouponFieldWords = {
  couponCode: 'Coupon code',
  add: 'Add a coupon',
  apply: 'Apply',
  wrong: 'We don’t know this code. Check the letters and try again.',
  expired: 'This code has ended.',
  failed: 'The code could not be checked. Try again.',
  savings(amount: string) {
    return `You save ${amount}`
  },
  // Only heard, with a screen reader.
  checking: 'Checking the code',
  removeCode(code: string) {
    return `Remove ${code}`
  },
  codeRemoved(code: string) {
    return `${code} removed`
  },
}
