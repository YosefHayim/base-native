import { keepBetween } from '../../device/keep-between'

export interface BuyableStock {
  // How many the shop has. Without it there are enough.
  inStock?: number | undefined
  // How many one customer may have, together with the ones in the cart.
  limitPerCustomer?: number | undefined
  amountInCart?: number | undefined
}

export type BuyAnswer = 'open' | 'soldOut' | 'cartHasAll'

// Enough for one press, and still a number that fits into the bar.
const MOST_AT_ONCE = 99

export function readBuyAnswer(stock: BuyableStock): BuyAnswer {
  if (stock.inStock != null && stock.inStock <= 0) {
    return 'soldOut'
  }

  if (readMostAmount(stock) == 0) {
    return 'cartHasAll'
  }

  return 'open'
}

// What is in the cart already counts for the stock and for the limit.
export function readMostAmount({
  inStock = Number.POSITIVE_INFINITY,
  limitPerCustomer = Number.POSITIVE_INFINITY,
  amountInCart = 0,
}: BuyableStock): number {
  const mostToOwn = Math.min(inStock, limitPerCustomer)
  const mostToAdd = Math.max(mostToOwn - amountInCart, 0)

  return Math.min(mostToAdd, MOST_AT_ONCE)
}

// Explains why there is no more, although the shop has more.
export function isAtCustomerLimit(
  amount: number,
  { limitPerCustomer, amountInCart = 0 }: BuyableStock,
): boolean {
  if (limitPerCustomer == null) {
    return false
  }

  return amount + amountInCart >= limitPerCustomer
}

// The stock can shrink while somebody looks at the page.
export function keepBuyableAmount(amount: number, mostAmount: number): number {
  return keepBetween(amount, 1, Math.max(mostAmount, 1))
}

// An old price is only worth showing when it was higher.
export function readOldPrice(
  price: number,
  priceBefore: number | undefined,
): number | null {
  if (priceBefore == null || priceBefore <= price) {
    return null
  }

  return priceBefore
}
