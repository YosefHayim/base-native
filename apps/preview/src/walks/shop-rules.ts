import { type CartItem, readBuyableQuantity } from 'touchmade/parts/cart-items'
import type { CouponAnswer } from 'touchmade/parts/coupon-field-rules'
import {
  type OrderAmounts,
  type OrderLine,
  readLineCents,
} from 'touchmade/parts/order-summary-sums'

import prices from '@/copy/buying-flow.json'

// How many of every kind are left, by the id of the variant.
export type Stock = Readonly<Record<string, number>>

export interface BoughtThings {
  items: readonly CartItem[]
  coupon: { code: string; savings: number } | null
}

interface AddedItem {
  items: readonly CartItem[]
  addedItem: CartItem
  // How many the shop still has.
  inStock: number
}

// A second one of the same kind counts up, and never past what is left.
export function addToCart({
  items,
  addedItem,
  inStock,
}: AddedItem): CartItem[] {
  const itemInCart = items.find(function isSameKind(item) {
    return item.id == addedItem.id
  })

  if (itemInCart == null) {
    return [...items, { ...addedItem, quantity: 1 }]
  }

  return items.map(function countUp(item) {
    if (item.id != addedItem.id) {
      return item
    }

    if (item.savedForLater == true) {
      return { ...item, savedForLater: false }
    }

    return { ...item, quantity: Math.min(item.quantity + 1, inStock) }
  })
}

export function countInCart(items: readonly CartItem[]): number {
  let pieces = 0

  for (const item of items) {
    if (item.savedForLater != true) {
      pieces += readBuyableQuantity(item)
    }
  }

  return pieces
}

// The cart always knows how many are left by now.
export function countWhatIsLeft(
  items: readonly CartItem[],
  stock: Stock,
): CartItem[] {
  return items.map(function countOne(item) {
    return { ...item, inStock: stock[item.id] ?? 0 }
  })
}

export function takeFromStock(
  stock: Stock,
  boughtItems: readonly CartItem[],
): Stock {
  const stockAfter = { ...stock }

  for (const { id, quantity } of boughtItems) {
    const left = stockAfter[id] ?? 0

    stockAfter[id] = Math.max(0, left - quantity)
  }

  return stockAfter
}

// What is sold out or saved for later waits in the cart for another time.
export function listItemsLeftInCart(
  items: readonly CartItem[],
  boughtItems: readonly CartItem[],
): CartItem[] {
  return items.filter(function wasNotBought(item) {
    const isBought = boughtItems.some(function isSameKind(boughtItem) {
      return boughtItem.id == item.id
    })

    return isBought == false
  })
}

function addUp(lines: readonly OrderLine[]): number {
  let cents = 0

  for (const line of lines) {
    cents += readLineCents(line)
  }

  return cents
}

export function answerCoupon(
  code: string,
  lines: readonly OrderLine[],
): CouponAnswer {
  if (code != prices.coupon) {
    return { status: 'wrong' }
  }

  const cents = addUp(lines)

  if (cents < prices.couponSmallest) {
    return { status: 'refused', message: prices.couponTooSmall }
  }

  return {
    status: 'applied',
    savings: Math.round(cents * prices.couponShare),
    description: prices.couponLine,
  }
}

const POST = 'post'

// Only the post is free from a certain sum on.
export function readFreeDeliveryFrom(deliveryId: string) {
  if (deliveryId == POST) {
    return prices.freeDeliveryFrom
  }

  return undefined
}

export function readDeliveryPrice(deliveryId: string): number {
  const chosenDelivery = prices.deliveries.find(function isChosen({ id }) {
    return id == deliveryId
  })

  return chosenDelivery?.price ?? 0
}

export function readDeliveryCents(
  deliveryId: string,
  lines: readonly OrderLine[],
): number {
  const freeFrom = readFreeDeliveryFrom(deliveryId)

  if (freeFrom != null && addUp(lines) >= freeFrom) {
    return 0
  }

  return readDeliveryPrice(deliveryId)
}

export function writeOrderAmounts(
  { items, coupon }: BoughtThings,
  deliveryId: string,
): OrderAmounts {
  const lines = items.map(writeOrderLine)
  const delivery = readDeliveryCents(deliveryId, lines)

  if (coupon == null) {
    return { lines, delivery }
  }

  const { code, savings } = coupon

  return {
    lines,
    discounts: [{ id: 'coupon', label: code, savings }],
    delivery,
  }
}

function writeOrderLine(item: CartItem): OrderLine {
  const { id, title, description = '', price, quantity } = item

  return { id, title, description, price, quantity }
}

// What was paid for these things: their price without their share of the coupon.
export function readMoneyBack(
  { items, coupon }: BoughtThings,
  returnedIds: readonly string[],
): number {
  const returnedItems = items.filter(function goesBack(item) {
    return returnedIds.includes(item.id)
  })
  const returnedCents = addUp(returnedItems)

  if (coupon == null || returnedCents == 0) {
    return returnedCents
  }

  const share = returnedCents / addUp(items)

  return returnedCents - Math.round(coupon.savings * share)
}
