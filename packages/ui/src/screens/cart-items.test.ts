import { describe, expect, test } from 'vitest'
import { readOrderTotal } from '../shop/order-summary/sums'
import {
  type CartItem,
  listCartLines,
  placeRemovedItems,
  readCartDelivery,
  removeItem,
} from './cart-items'

const bowl: CartItem = {
  id: 'bowl',
  title: 'Speckled bowl',
  price: 3800,
  quantity: 2,
}
const cup: CartItem = {
  id: 'cup',
  title: 'Espresso cup',
  price: 1690,
  quantity: 3,
}
const apron: CartItem = {
  id: 'apron',
  title: 'Linen apron',
  price: 5450,
  quantity: 1,
}

function readTotal(items: readonly CartItem[]) {
  return readOrderTotal({ lines: listCartLines(items) })
}

function readIds(items: readonly CartItem[]) {
  return items.map(function readId(item) {
    return item.id
  })
}

describe('what is paid for', function describeTotal() {
  test('every thing times how many there are', function addsUp() {
    expect(readTotal([bowl, cup, apron])).toBe(7600 + 5070 + 5450)
  })

  test('a thing that sold out meanwhile costs nothing', function skipsSoldOut() {
    const soldOutApron = { ...apron, inStock: 0 }

    expect(readTotal([bowl, soldOutApron])).toBe(7600)
  })

  test('only as many as the shop still has', function paysForWhatIsLeft() {
    const lastCup = { ...cup, inStock: 1 }

    expect(readTotal([lastCup])).toBe(1690)
  })

  test('a thing saved for later costs nothing', function skipsSaved() {
    const savedApron = { ...apron, savedForLater: true }

    expect(readTotal([bowl, savedApron])).toBe(7600)
  })
})

describe('a removed thing', function describeRemoved() {
  const order = ['bowl', 'cup', 'apron']

  test('keeps its place, so it can come back to it', function keepsPlace() {
    const left = removeItem([bowl, cup, apron], 'cup')
    const placed = placeRemovedItems({
      items: left,
      removedItems: [cup],
      order,
    })

    expect(readIds(left)).toEqual(['bowl', 'apron'])
    expect(readIds(placed)).toEqual(order)
  })

  test('does not hide what the app adds meanwhile', function keepsNewItems() {
    const vase = { ...bowl, id: 'vase' }
    const placed = placeRemovedItems({
      items: [apron, vase],
      removedItems: [bowl],
      order,
    })

    expect(readIds(placed)).toEqual(['bowl', 'apron', 'vase'])
  })
})

describe('delivery', function describeDelivery() {
  const price = { delivery: 590, freeDeliveryFrom: 8000 }

  test('says how much is missing until it is free', function saysWhatIsMissing() {
    expect(readCartDelivery({ ...price, linesCents: 7600 })).toEqual({
      kind: 'paid',
      cents: 590,
      centsUntilFree: 400,
    })
  })

  test('is free from exactly the promised amount', function isFreeFromLimit() {
    expect(readCartDelivery({ ...price, linesCents: 8000 }).kind).toBe('free')
    expect(readCartDelivery({ ...price, linesCents: 7999 }).kind).toBe('paid')
  })

  test('is not promised to be free when nobody knows the price', function staysUnknown() {
    const delivery = readCartDelivery({
      linesCents: 9000,
      delivery: null,
      freeDeliveryFrom: 8000,
    })

    expect(delivery.kind).toBe('unknown')
  })
})
