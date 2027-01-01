import type { CartItem } from 'touchmade/parts/cart-items'
import { readOrderTotal } from 'touchmade/parts/order-summary-sums'
import { expect, test } from 'vitest'

import {
  addToCart,
  answerCoupon,
  countInCart,
  countWhatIsLeft,
  listItemsLeftInCart,
  readMoneyBack,
  takeFromStock,
  writeOrderAmounts,
} from './shop-rules'

const bowls: CartItem = {
  id: 'bowl-wide',
  title: 'Speckled bowl',
  price: 3800,
  quantity: 2,
}
const apron: CartItem = {
  id: 'apron-sand',
  title: 'Linen apron',
  price: 5400,
  quantity: 1,
}
const cups: CartItem = {
  id: 'cup-sea',
  title: 'Espresso cup',
  price: 1800,
  quantity: 2,
  inStock: 0,
}
const vase: CartItem = {
  id: 'vase-chalk',
  title: 'Tall vase',
  price: 7200,
  quantity: 1,
  savedForLater: true,
}
const tenPercent = { code: 'KILN10', savings: 1300 }

test('the coupon takes a tenth off, and refuses a small cart', function checksCoupon() {
  expect(answerCoupon('KILN10', [bowls, apron])).toMatchObject({
    status: 'applied',
    savings: 1300,
  })
  expect(answerCoupon('KILN10', [{ ...apron, price: 4999 }]).status).toBe(
    'refused',
  )
  expect(answerCoupon('KILN99', [bowls]).status).toBe('wrong')
})

test('an order costs its things, less the coupon, plus the delivery', function addsUp() {
  const bought = { items: [bowls, apron], coupon: tenPercent }

  expect(readOrderTotal(writeOrderAmounts(bought, 'post'))).toBe(12190)
  expect(readOrderTotal(writeOrderAmounts(bought, 'bike'))).toBe(12650)
  expect(readOrderTotal(writeOrderAmounts(bought, 'shop'))).toBe(11700)
})

test('the post is free from 150 euros on, and the bike never is', function givesFreePost() {
  const bought = { items: [{ ...bowls, price: 7500 }], coupon: null }

  expect(writeOrderAmounts(bought, 'post').delivery).toBe(0)
  expect(writeOrderAmounts(bought, 'bike').delivery).toBe(950)
})

test('nobody can add more than there are left', function stopsAtStock() {
  const once = addToCart({ items: [bowls], addedItem: bowls, inStock: 3 })
  const twice = addToCart({ items: once, addedItem: bowls, inStock: 3 })

  expect(once[0]?.quantity).toBe(3)
  expect(twice[0]?.quantity).toBe(3)
})

test('adding what was saved for later moves it into the cart', function movesSaved() {
  const [movedVase] = addToCart({ items: [vase], addedItem: vase, inStock: 2 })

  expect(movedVase).toMatchObject({ savedForLater: false, quantity: 1 })
})

test('the cart counts only what can be bought now', function countsBuyable() {
  expect(countInCart([bowls, apron, cups, vase])).toBe(3)
})

test('a paid order leaves the stock, and the rest stays in the cart', function takesStock() {
  const items = [bowls, apron, cups, vase]
  const stock = takeFromStock({ 'bowl-wide': 3, 'apron-sand': 1 }, [
    bowls,
    apron,
  ])
  const [bowlsLater] = countWhatIsLeft([bowls], stock)

  expect(stock).toEqual({ 'bowl-wide': 1, 'apron-sand': 0 })
  expect(bowlsLater?.inStock).toBe(1)
  expect(listItemsLeftInCart(items, [bowls, apron])).toEqual([cups, vase])
})

test('money back is what was really paid for the things', function paysBack() {
  const bought = { items: [bowls, apron], coupon: tenPercent }
  const forBowls = readMoneyBack(bought, ['bowl-wide'])
  const forApron = readMoneyBack(bought, ['apron-sand'])

  expect(forBowls).toBe(6840)
  expect(forApron).toBe(4860)
  expect(forBowls + forApron).toBe(11700)
  expect(readMoneyBack(bought, [])).toBe(0)
})
