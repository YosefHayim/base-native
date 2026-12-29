import { describe, expect, test } from 'vitest'

import {
  isAtCustomerLimit,
  keepBuyableAmount,
  readBuyAnswer,
  readMostAmount,
  readOldPrice,
} from './buy-bar-rules'

describe('how many somebody can add', function describeMostAmount() {
  test('is what the shop has when that is less than the limit', function staysInStock() {
    expect(readMostAmount({ inStock: 2, limitPerCustomer: 5 })).toBe(2)
  })

  test('counts what is in the cart for the limit of a customer', function countsTheCart() {
    expect(readMostAmount({ limitPerCustomer: 3, amountInCart: 2 })).toBe(1)
  })

  test('does not run out only because a shop has no limit', function staysOpen() {
    expect(readBuyAnswer({ amountInCart: 250 })).toBe('open')
  })
})

describe('the button to buy', function describeBuying() {
  test('is sold out when the shop has none', function sellsNothing() {
    expect(readBuyAnswer({ inStock: 0, amountInCart: 1 })).toBe('soldOut')
  })

  test('says that the cart has all once the limit is used up', function stopsAtTheLimit() {
    expect(readBuyAnswer({ limitPerCustomer: 2, amountInCart: 2 })).toBe(
      'cartHasAll',
    )
    expect(readBuyAnswer({ limitPerCustomer: 2, amountInCart: 5 })).toBe(
      'cartHasAll',
    )
  })
})

test('the limit is reached together with what is in the cart', function reachesTheLimit() {
  expect(isAtCustomerLimit(1, { limitPerCustomer: 3, amountInCart: 2 })).toBe(
    true,
  )
  expect(isAtCustomerLimit(2, { limitPerCustomer: 3 })).toBe(false)
  expect(isAtCustomerLimit(99, { inStock: 99 })).toBe(false)
})

test('an amount shrinks with the stock, and is never less than one', function followsTheStock() {
  expect(keepBuyableAmount(4, 2)).toBe(2)
  expect(keepBuyableAmount(1, 0)).toBe(1)
})

test('an old price is only shown when it was higher', function showsRealSavings() {
  expect(readOldPrice(2400, 3000)).toBe(3000)
  expect(readOldPrice(2400, 2400)).toBeNull()
  expect(readOldPrice(2400, 1900)).toBeNull()
  expect(readOldPrice(2400, undefined)).toBeNull()
})
