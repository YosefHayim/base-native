import type { WalletCoupon } from 'touchmade/coupon-wallet'

import copy from '@/copy/coupon-wallet.json'

export const couponDay = new Date(2027, 2, 9)

export const kitchen: WalletCoupon = {
  id: 'kitchen',
  title: copy.titles.kitchen,
  savings: { percent: 15 },
  minimumOrder: 5000,
  validUntil: new Date(2027, 2, 31),
}

export const welcome: WalletCoupon = {
  id: 'welcome',
  title: copy.titles.welcome,
  savings: { amount: 1000 },
  validUntil: new Date(2027, 2, 9),
}

export const delivery: WalletCoupon = {
  id: 'delivery',
  title: copy.titles.delivery,
}

export const spring: WalletCoupon = {
  id: 'spring',
  title: copy.titles.spring,
  savings: { percent: 20 },
  validFrom: new Date(2027, 2, 20),
  validUntil: new Date(2027, 3, 4),
}

export const birthday: WalletCoupon = {
  id: 'birthday',
  title: copy.titles.birthday,
  savings: { amount: 1500 },
  validUntil: new Date(2027, 5, 30),
  used: true,
}

export const winter: WalletCoupon = {
  id: 'winter',
  title: copy.titles.winter,
  savings: { percent: 30 },
  validUntil: new Date(2027, 1, 14),
}

export const longCoupon: WalletCoupon = {
  id: 'long',
  title: copy.titles.long,
  savings: { amount: 12500000 },
}

// This shop lets free delivery go with everything.
export function goesWithDelivery(
  coupon: WalletCoupon,
  couponInUse: WalletCoupon,
): boolean {
  return coupon.id == delivery.id || couponInUse.id == delivery.id
}
