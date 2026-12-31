import type { ReactNode } from 'react'

import type { OrderLine } from '../shop/order-summary/sums'

export interface CartItem {
  id: string
  title: string
  // A size or a color.
  description?: string
  // The cents for one of them.
  price: number
  // What one cost when it was put in, in cents.
  priceBefore?: number
  quantity: number
  // How many the shop still has. Zero is sold out.
  inStock?: number
  // Set aside, and not part of this order.
  savedForLater?: boolean
  picture?: ReactNode
}

interface RemovedItems {
  items: readonly CartItem[]
  removedItems: readonly CartItem[]
  // The ids as they stood before anything was removed.
  order: readonly string[]
}

interface ChangedItem {
  items: readonly CartItem[]
  itemId: string
  change: Partial<CartItem>
}

export type CartDelivery =
  | { kind: 'unknown' }
  | { kind: 'paid'; cents: number; centsUntilFree: number | null }
  | { kind: 'free' }

interface DeliveryPrice {
  linesCents: number
  delivery: number | null | undefined
  freeDeliveryFrom: number | undefined
}

// Nobody can buy more than there are left.
export function readBuyableQuantity({ quantity, inStock }: CartItem): number {
  if (inStock == null) {
    return quantity
  }

  return Math.min(quantity, inStock)
}

export function isSoldOut({ inStock }: CartItem): boolean {
  return inStock == 0
}

// Only what is paid for now: nothing set aside, and nothing sold out.
export function listCartLines(items: readonly CartItem[]): OrderLine[] {
  const boughtItems = items.filter(function isBought(item) {
    return item.savedForLater != true && readBuyableQuantity(item) > 0
  })

  return boughtItems.map(function writeLine(item) {
    const { id, title, description, price, picture } = item
    const line: OrderLine = {
      id,
      title,
      quantity: readBuyableQuantity(item),
      price,
      media: picture,
    }

    if (description != null) {
      line.description = description
    }

    return line
  })
}

export function changeItem({ items, itemId, change }: ChangedItem): CartItem[] {
  return items.map(function changeOne(item) {
    if (item.id == itemId) {
      return { ...item, ...change }
    }

    return item
  })
}

export function removeItem(
  items: readonly CartItem[],
  itemId: string,
): CartItem[] {
  return items.filter(function isKept(item) {
    return item.id != itemId
  })
}

// A removed thing keeps its place, so a way back stands where the thing stood.
export function placeRemovedItems({
  items,
  removedItems,
  order,
}: RemovedItems): CartItem[] {
  const allItems = [...items, ...removedItems]
  const knownItems: CartItem[] = []

  for (const itemId of order) {
    const knownItem = allItems.find(function hasId(item) {
      return item.id == itemId
    })

    if (knownItem != null) {
      knownItems.push(knownItem)
    }
  }

  const newItems = items.filter(function isNew(item) {
    return order.includes(item.id) == false
  })

  return [...knownItems, ...newItems]
}

export function readCartDelivery({
  linesCents,
  delivery,
  freeDeliveryFrom,
}: DeliveryPrice): CartDelivery {
  if (delivery == null) {
    return { kind: 'unknown' }
  }

  if (delivery == 0) {
    return { kind: 'free' }
  }

  if (freeDeliveryFrom == null) {
    return { kind: 'paid', cents: delivery, centsUntilFree: null }
  }

  if (linesCents >= freeDeliveryFrom) {
    return { kind: 'free' }
  }

  const centsUntilFree = freeDeliveryFrom - linesCents

  return { kind: 'paid', cents: delivery, centsUntilFree }
}
