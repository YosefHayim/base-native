import { describe, expect, test } from 'vitest'

import {
  listReplacedCoupons,
  readCouponAnswer,
  sortByEnd,
  type WalletCoupon,
} from './coupon-wallet-rules'

const today = new Date(2027, 2, 9)

const kitchen: WalletCoupon = {
  id: 'kitchen',
  title: 'Everything for the kitchen',
  savings: { percent: 15 },
  validFrom: new Date(2027, 2, 1),
  validUntil: new Date(2027, 2, 31),
  minimumOrder: 5000,
}

const delivery: WalletCoupon = { id: 'delivery', title: 'Free delivery' }

const welcome: WalletCoupon = {
  id: 'welcome',
  title: 'Your first order',
  savings: { amount: 1000 },
  validUntil: new Date(2027, 2, 12),
}

describe('a coupon', function describeCoupon() {
  test('works on its whole last day and not after it', function worksUntilTheEnd() {
    const lateOnTheLastDay = new Date(2027, 2, 31, 23, 50)
    const dayAfter = new Date(2027, 3, 1, 0, 5)

    expect(
      readCouponAnswer(kitchen, { today: lateOnTheLastDay, orderTotal: 5000 }),
    ).toEqual({ status: 'usable' })
    expect(
      readCouponAnswer(kitchen, { today: dayAfter, orderTotal: 5000 }),
    ).toEqual({ status: 'ended' })
  })

  test('does not work before its first day', function waitsForItsDay() {
    const dayBefore = new Date(2027, 1, 28, 23, 0)

    expect(
      readCouponAnswer(kitchen, { today: dayBefore, orderTotal: 5000 }),
    ).toEqual({ status: 'notYet' })
  })

  test('says how much the order still needs', function tellsWhatIsMissing() {
    expect(readCouponAnswer(kitchen, { today, orderTotal: 3800 })).toEqual({
      status: 'orderTooSmall',
      missing: 1200,
    })
    expect(readCouponAnswer(kitchen, { today, orderTotal: 5000 })).toEqual({
      status: 'usable',
    })
  })

  test('is not refused before there is an order', function waitsForAnOrder() {
    expect(readCouponAnswer(kitchen, { today, orderTotal: null })).toEqual({
      status: 'usable',
    })
  })

  test('stays used, also when it has ended or the order is too small', function staysUsed() {
    const usedKitchen = { ...kitchen, used: true }

    expect(
      readCouponAnswer(usedKitchen, {
        today: new Date(2028, 0, 1),
        orderTotal: 0,
      }),
    ).toEqual({ status: 'used' })
  })
})

describe('using a coupon', function describeUsing() {
  test('puts back the ones that the shop does not combine with it', function replaces() {
    function onlyWithDelivery(_coupon: WalletCoupon, inUse: WalletCoupon) {
      return inUse.id == 'delivery'
    }

    const couponsInUse = [delivery, welcome]

    expect(
      listReplacedCoupons(kitchen, couponsInUse, onlyWithDelivery),
    ).toEqual([welcome])
  })

  test('never puts back itself', function keepsItself() {
    function neverCombine() {
      return false
    }

    expect(listReplacedCoupons(kitchen, [kitchen], neverCombine)).toEqual([])
  })
})

test('the coupon that ends first comes first, one without an end last', function sorts() {
  expect(sortByEnd([delivery, kitchen, welcome])).toEqual([
    welcome,
    kitchen,
    delivery,
  ])
})
