import { useState } from 'react'
import type { Address } from 'touchmade/address-search'
import type { CheckedOutCart, CouponAnswer } from 'touchmade/cart-screen'
import type { CheckoutPayment } from 'touchmade/checkout-payment'
import type { Coupon } from 'touchmade/coupon-field-rules'
import type { OrderLine } from 'touchmade/order-summary-sums'

import { waitLikeANetwork } from '@/docs/example-app'

import {
  createCartItem,
  findById,
  firstAddresses,
  firstCart,
  firstOrder,
  firstOrderId,
  firstStock,
  type Order,
  oldOrder,
  readRoute,
  type ShopAddress,
  type ShopReturn,
  today,
} from './shop-data'
import {
  addToCart,
  answerCoupon,
  type BoughtThings,
  countWhatIsLeft,
  listItemsLeftInCart,
  takeFromStock,
} from './shop-rules'

export type ShopStart = 'shop' | 'cart' | 'checkout' | 'tracking'

// What somebody is about to pay for. It keeps its number until it is paid.
interface Checkout extends BoughtThings {
  orderId: string
  coupon: Coupon | null
}

// Keeps everything that goes from one screen to the next. In your app, a server
// does the most of this.
export function useShop(startsAt: ShopStart) {
  const [stock, setStock] = useState(firstStock)
  const [keptItems, setKeptItems] = useState(function fillCart() {
    if (startsAt == 'cart' || startsAt == 'checkout') {
      return firstCart
    }

    return []
  })
  const [coupon, setCoupon] = useState<Coupon | null>(null)
  const [checkout, setCheckout] = useState<Checkout>({
    orderId: firstOrderId,
    items: firstOrder.items,
    coupon: null,
  })
  const [payment, setPayment] = useState<CheckoutPayment | undefined>()
  const [orders, setOrders] = useState(function listOrders(): Order[] {
    if (startsAt == 'tracking') {
      return [firstOrder, oldOrder]
    }

    return [oldOrder]
  })
  const [addresses, setAddresses] = useState(firstAddresses)
  const [addressId, setAddressId] = useState(firstOrder.address.id)
  const [typedAddress, setTypedAddress] = useState<Address | null>(null)
  const [deliveryId, setDeliveryId] = useState(firstOrder.deliveryId)
  const [cardId, setCardId] = useState<string | null>(firstOrder.cardId)
  const [recentSearches, setRecentSearches] = useState<readonly string[]>([])
  // What was looked at last of every product, by its id.
  const [chosenValues, setChosenValues] = useState<Record<string, string>>({})

  const items = countWhatIsLeft(keptItems, stock)
  const address = findById(addresses, addressId)

  function changeOrder(orderId: string, change: Partial<Order>) {
    setOrders(function changeOne(ordersBefore) {
      return ordersBefore.map(function changeIt(order) {
        if (order.id == orderId) {
          return { ...order, ...change }
        }

        return order
      })
    })
  }

  return {
    stock,
    items,
    coupon,
    checkout,
    payment,
    orders,
    addresses,
    address,
    typedAddress,
    deliveryId,
    cardId,
    recentSearches,
    chosenValues,
    changeItems: setKeptItems,
    changePayment: setPayment,
    typeAddress: setTypedAddress,
    chooseAddress: setAddressId,
    chooseDelivery: setDeliveryId,
    chooseCard: setCardId,
    keepSearches: setRecentSearches,

    chooseValue(productId: string, valueId: string) {
      setChosenValues({ ...chosenValues, [productId]: valueId })
    },

    add(variantId: string) {
      const addedItem = createCartItem(variantId)

      if (addedItem == null) {
        return
      }

      setKeptItems(function addOne(itemsBefore) {
        return addToCart({
          items: itemsBefore,
          addedItem,
          inStock: stock[variantId] ?? 0,
        })
      })
    },

    async checkCoupon(
      code: string,
      lines: readonly OrderLine[],
    ): Promise<CouponAnswer> {
      await waitLikeANetwork()

      const answer = answerCoupon(code, lines)

      if (answer.status == 'applied') {
        setCoupon({ code, savings: answer.savings })
      }

      if (answer.status != 'applied' && code == coupon?.code) {
        setCoupon(null)
      }

      return answer
    },

    startCheckout(cart: CheckedOutCart) {
      let { orderId } = checkout
      const isPaid = findById(orders, orderId) != null

      if (isPaid) {
        orderId = String(Number(orderId) + 1)
      }

      setCoupon(cart.coupon)
      setCheckout({ orderId, items: cart.items, coupon: cart.coupon })
    },

    // The payment arrived, so the things leave the shelf and the cart.
    placeOrder() {
      const paidOrder: Order = {
        ...firstOrder,
        id: checkout.orderId,
        items: checkout.items,
        coupon: checkout.coupon,
        address: address ?? firstOrder.address,
        deliveryId,
        cardId: cardId ?? firstOrder.cardId,
        orderedOn: today,
      }

      setOrders([paidOrder, ...orders])
      setStock(takeFromStock(stock, checkout.items))
      setKeptItems(listItemsLeftInCart(keptItems, checkout.items))
      setCoupon(null)
      setPayment(undefined)
    },

    addAddress(newAddress: ShopAddress) {
      setAddresses([...addresses, newAddress])
      setAddressId(newAddress.id)
      setTypedAddress(null)
    },

    findOrder(orderId: string) {
      return findById(orders, orderId)
    },

    // Every look finds the parcel one stop further.
    async lookAgain({ id, deliveryId: orderDeliveryId, stopPlace }: Order) {
      await waitLikeANetwork()

      const lastPlace = readRoute(orderDeliveryId).stops.length - 1

      changeOrder(id, { stopPlace: Math.min(stopPlace + 1, lastPlace) })
    },

    sendBack(orderId: string, sentBack: ShopReturn) {
      changeOrder(orderId, { sentBack })
    },
  }
}

export type Shop = ReturnType<typeof useShop>
