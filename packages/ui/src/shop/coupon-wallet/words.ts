export interface CouponWalletWords {
  // Over the coupons, unless they have their own label.
  coupons: string
  // Over the ones that can't be used at the moment.
  notNow: string
  empty: string
  use: string
  inUse: string
  used: string
  noEnd: string
  endsToday: string
  until: (day: string) => string
  ended: (day: string) => string
  startsOn: (day: string) => string
  spendMore: (amount: string) => string
  replaces: (coupons: string) => string
  nowInUse: (coupon: string) => string
  putBack: (coupon: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    couponWallet: CouponWalletWords
  }
}

export const englishCouponWalletWords = {
  coupons: 'Your coupons',
  notNow: 'Can’t be used now',
  empty: 'No coupons yet',
  use: 'Use',
  inUse: 'In use',
  used: 'Already used',
  noEnd: 'No end date',
  endsToday: 'Ends today',
  until(day: string) {
    return `Until ${day}`
  },
  ended(day: string) {
    return `Ended ${day}`
  },
  startsOn(day: string) {
    return `Starts ${day}`
  },
  spendMore(amount: string) {
    return `Add ${amount} more to use it`
  },
  replaces(coupons: string) {
    return `Takes the place of ${coupons}`
  },
  // Only heard, with a screen reader.
  nowInUse(coupon: string) {
    return `${coupon} is in use`
  },
  putBack(coupon: string) {
    return `${coupon} is not in use any more`
  },
}
