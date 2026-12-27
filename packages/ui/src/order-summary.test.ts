import { describe, expect, test } from 'vitest'

import {
  countPieces,
  explainChange,
  listAmountMistakes,
  listOrderParts,
  type OrderAmounts,
  readLineCents,
  readOrderTotal,
  readPartsTotal,
} from './order-summary-sums'

const shirt = { id: 'shirt', title: 'Linen shirt', price: 6900 }
const socks = { id: 'socks', title: 'Wool socks', price: 1490, quantity: 3 }

const order: OrderAmounts = {
  lines: [shirt, socks],
  discounts: [{ id: 'spring', label: 'SPRING15', savings: 1705 }],
  delivery: 800,
  tax: 921,
}

describe('the total', function describeTotal() {
  test('is the sum of everything above it', function addsUp() {
    expect(readOrderTotal(order)).toBe(6900 + 4470 - 1705 + 800 + 921)
  })

  test('adds what is shown, also when an app sends parts of a cent', function addsShownCents() {
    const thirds: OrderAmounts = {
      lines: [
        { id: 'one', title: 'One', price: 33.4 },
        { id: 'two', title: 'Two', price: 33.4 },
        { id: 'three', title: 'Three', price: 33.4 },
      ],
      delivery: 0.4,
      tax: 0.4,
    }

    expect(readOrderTotal(thirds)).toBe(99)
  })

  test('does not add a tax that the prices already hold', function skipsIncludedTax() {
    const included = { ...order, taxIncluded: true }

    expect(readOrderTotal(included)).toBe(readOrderTotal(order) - 921)
  })

  test('leaves out a delivery that is not known yet', function skipsUnknownDelivery() {
    const parts = listOrderParts({ ...order, delivery: null })

    expect(readPartsTotal(parts)).toBe(readOrderTotal(order) - 800)
    expect(parts).toContainEqual({
      id: 'delivery',
      kind: 'delivery',
      cents: null,
    })
  })

  test('never goes below zero through discounts, and delivery is still paid', function stopsAtZero() {
    const vouchers: OrderAmounts = {
      lines: [shirt],
      discounts: [
        { id: 'gift', label: 'Gift card', savings: 5000 },
        { id: 'welcome', label: 'WELCOME', savings: 5000 },
      ],
      delivery: 800,
    }
    const cents = listOrderParts(vouchers).map(function readCents(part) {
      return part.cents
    })

    expect(cents).toEqual([6900, -5000, -1900, 800])
    expect(readOrderTotal(vouchers)).toBe(800)
  })

  test('is never raised by a discount, not even by a wrong one', function neverRaises() {
    const refund = { id: 'refund', title: 'Returned shirt', price: -6900 }
    const gift = { id: 'gift', label: 'Gift card', savings: 500 }
    const wrong = { id: 'wrong', label: 'WRONG', savings: -500 }

    expect(readOrderTotal({ lines: [refund], discounts: [gift] })).toBe(-6900)
    expect(readOrderTotal({ lines: [shirt], discounts: [wrong] })).toBe(6900)
    expect(readOrderTotal({ lines: [shirt], discounts: [wrong, gift] })).toBe(
      6400,
    )
  })

  test('does not count a coupon that stopped working', function skipsInvalid() {
    const parts = listOrderParts({
      lines: [shirt],
      discounts: [
        { id: 'spring', label: 'SPRING15', savings: 1705, invalid: true },
      ],
    })

    expect(readPartsTotal(parts)).toBe(6900)
    expect(parts).toHaveLength(1)
  })

  test('comes with a warning for amounts that can’t be right', function findsMistakes() {
    const refund = { id: 'refund', title: 'Returned shirt', price: -6900 }
    const wrong = { id: 'wrong', label: 'WRONG', savings: -500 }

    expect(listAmountMistakes(order)).toEqual([])
    expect(
      listAmountMistakes({ lines: [refund], discounts: [wrong] }),
    ).toHaveLength(2)
  })
})

test('a line costs its price times how many there are', function multiplies() {
  expect(readLineCents(socks)).toBe(4470)
  expect(readLineCents(shirt)).toBe(6900)
  expect(countPieces([shirt, socks])).toBe(4)
})

describe('a changed total', function describeChange() {
  const before = listOrderParts(order)

  test('names what changed it', function namesReason() {
    const now = listOrderParts({ ...order, delivery: 1600 })
    const change = explainChange(before, now)

    expect(change?.cents).toBe(800)
    expect(change?.changedParts).toMatchObject([{ kind: 'delivery' }])
  })

  test('also names what is gone', function namesGonePart() {
    const now = listOrderParts({ ...order, discounts: [] })
    const change = explainChange(before, now)

    expect(change?.cents).toBe(1705)
    expect(change?.changedParts).toMatchObject([{ label: 'SPRING15' }])
  })

  test('is not one when the sum is the same', function staysQuiet() {
    const now = listOrderParts({ ...order })

    expect(explainChange(before, now)).toBeNull()
  })
})
