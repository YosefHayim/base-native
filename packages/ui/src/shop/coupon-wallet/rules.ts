import { readValidDays } from '../valid-days'

export type CouponSavings =
  | { percent: number }
  // In cents.
  | { amount: number }

export interface WalletCoupon {
  id: string
  // What it is good for, such as Everything for the kitchen.
  title: string
  // Without it the coupon does something else, such as free delivery.
  savings?: CouponSavings
  // The first and the last day it works.
  validFrom?: Date
  validUntil?: Date
  // In cents. The order has to reach it.
  minimumOrder?: number
  used?: boolean
}

export type CouponAnswer =
  | { status: 'usable' }
  | { status: 'used' | 'ended' | 'notYet' }
  // How many cents the order still needs.
  | { status: 'orderTooSmall'; missing: number }

export interface CouponMoment {
  today: Date | null
  // Null while there is no order yet. Then no minimum stands in the way.
  orderTotal: number | null
}

// Whether the second coupon may stay when the first one is used. Your shop knows.
export type CanCombine = (
  coupon: WalletCoupon,
  couponInUse: WalletCoupon,
) => boolean

// A used coupon stays used, and an ended one never works again, so these are
// said before anything that somebody could still change.
export function readCouponAnswer(
  coupon: WalletCoupon,
  { today, orderTotal }: CouponMoment,
): CouponAnswer {
  if (coupon.used) {
    return { status: 'used' }
  }

  const days = readValidDays(coupon, today)

  if (days == 'ended' || days == 'notYet') {
    return { status: days }
  }

  const { minimumOrder } = coupon

  if (minimumOrder == null || orderTotal == null) {
    return { status: 'usable' }
  }

  if (orderTotal < minimumOrder) {
    return { status: 'orderTooSmall', missing: minimumOrder - orderTotal }
  }

  return { status: 'usable' }
}

// The coupons that go back into the wallet when this one is used.
export function listReplacedCoupons(
  coupon: WalletCoupon,
  couponsInUse: readonly WalletCoupon[],
  canCombine: CanCombine,
): WalletCoupon[] {
  return couponsInUse.filter(function hasToGo(couponInUse) {
    return (
      couponInUse.id != coupon.id && canCombine(coupon, couponInUse) == false
    )
  })
}

// First what ends first, so nothing is forgotten. Coupons without an end last.
export function sortByEnd(coupons: readonly WalletCoupon[]): WalletCoupon[] {
  return [...coupons].sort(function endsBefore(coupon, otherCoupon) {
    return readEnd(coupon) - readEnd(otherCoupon)
  })
}

const NEVER_ENDS = Number.MAX_SAFE_INTEGER

function readEnd({ validUntil }: WalletCoupon): number {
  if (validUntil == null) {
    return NEVER_ENDS
  }

  return validUntil.getTime()
}
