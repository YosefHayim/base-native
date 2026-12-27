import type { CartItem, CouponAnswer } from 'base-native/cart-screen'
import { CheckoutScreen, type PaymentAnswer } from 'base-native/checkout-screen'
import type { IconName } from 'base-native/icon'
import type {
  DeliveryProof,
  OrderArrival,
  TrackedThing,
  TrackingStop,
} from 'base-native/order-tracking-screen'
import type { ComponentProps, ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/buying-flow.json'

import { exampleApp, waitLikeANetwork } from './example-app'
import {
  ApronPicture,
  BowlPicture,
  CupPicture,
  DoorstepPicture,
  VasePicture,
} from './shop-pictures'

function showPicture(itemId: string): ReactNode {
  switch (itemId) {
    case 'bowl':
      return <BowlPicture />

    case 'apron':
      return <ApronPicture />

    case 'cup':
      return <CupPicture />

    default:
      return <VasePicture />
  }
}

export const shopItems: CartItem[] = copy.items.map(function addPicture(item) {
  return { ...item, picture: showPicture(item.id) }
})

interface BoughtItem {
  id: string
  title: string
  description?: string
  price: number
  quantity: number
}

// The same things, as the checkout lists them.
export function writeOrderLines(items: readonly BoughtItem[]) {
  return items.map(function writeLine(item) {
    const { id, title, description = '', price, quantity } = item
    const media = showSmallPicture(id)

    return { id, title, description, price, quantity, media }
  })
}

function showSmallPicture(itemId: string) {
  return <View style={looks.smallPicture}>{showPicture(itemId)}</View>
}

const looks = StyleSheet.create({
  smallPicture: {
    width: 44,
    height: 44,
    overflow: 'hidden',
    borderRadius: 8,
  },
})

export const trackedThings: TrackedThing[] = copy.things.map(
  function addPicture(thing) {
    return { ...thing, picture: showPicture(thing.id) }
  },
)

const stopSigns: Record<string, IconName> = {
  packed: 'bag',
  depot: 'building',
  van: 'car',
  door: 'home',
}

// Nobody knows yet when it reaches the stops after this one.
export function listKnownStops(currentStopId: string) {
  const currentPlace = copy.stops.findIndex(function isCurrent(stop) {
    return stop.id == currentStopId
  })

  return copy.stops.map(function hideFuture(stop, place) {
    if (place > currentPlace) {
      return { id: stop.id, title: stop.title }
    }

    return stop
  })
}

export function listStopsWithSigns(currentStopId: string): TrackingStop[] {
  return listKnownStops(currentStopId).map(function addSign(stop) {
    return { ...stop, sign: stopSigns[stop.id] ?? 'car' }
  })
}

export const trackingArrivals: Record<string, OrderArrival> = {
  packed: copy.arrival,
  depot: copy.lateArrival,
  van: copy.vanArrival,
  door: copy.doorArrival,
}

export const doorstepProof: DeliveryProof = {
  picture: <DoorstepPicture />,
  line: copy.proofLine,
}

interface PricedLine {
  price: number
  quantity?: number
}

export function addUpLines(lines: readonly PricedLine[]): number {
  let cents = 0

  for (const { price, quantity = 1 } of lines) {
    cents += price * quantity
  }

  return cents
}

// The server of the shop: every way it can answer.
export const exampleShop = {
  async checkCoupon(
    code: string,
    lines: readonly PricedLine[],
  ): Promise<CouponAnswer> {
    await waitLikeANetwork()

    if (code != copy.coupon) {
      return { status: 'wrong' }
    }

    const cents = addUpLines(lines)

    if (cents < copy.couponSmallest) {
      return { status: 'refused', message: copy.couponTooSmall }
    }

    return {
      status: 'applied',
      savings: Math.round(cents * copy.couponShare),
      description: copy.couponLine,
    }
  },

  async cannotCheckCoupon(): Promise<CouponAnswer> {
    await waitLikeANetwork()

    throw new Error('Network request failed')
  },

  async takesPayment(): Promise<PaymentAnswer> {
    await waitLikeANetwork()

    return { status: 'paid' }
  },

  async declinesPayment(): Promise<PaymentAnswer> {
    await waitLikeANetwork()

    return { status: 'declined', message: copy.declined }
  },

  async neverAnswers(): Promise<PaymentAnswer> {
    await exampleApp.neverAnswers()

    return { status: 'unsure' }
  },

  async losesConnection(): Promise<PaymentAnswer> {
    await waitLikeANetwork()

    throw new Error('Network request failed')
  },

  async neverGotPayment(): Promise<PaymentAnswer> {
    await waitLikeANetwork()

    return { status: 'not-charged' }
  },

  async stillLooksForPayment(): Promise<PaymentAnswer> {
    await waitLikeANetwork()

    return { status: 'unsure' }
  },
}

type CheckoutSettings = ComponentProps<typeof CheckoutScreen>

const boughtItems = shopItems.slice(0, 2)

export const exampleOrder: CheckoutSettings = {
  orderId: copy.orderId,
  amounts: {
    lines: writeOrderLines(boughtItems),
    delivery: copy.deliveryCents,
  },
  currency: copy.currency,
  locale: copy.locale,
  address: copy.addresses[0] ?? null,
  delivery: copy.deliveries[0] ?? null,
  payment: copy.payments[0] ?? null,
  onAddress: exampleApp.opensAnotherScreen,
  onDelivery: exampleApp.opensAnotherScreen,
  onPayment: exampleApp.opensAnotherScreen,
  onPay: exampleShop.takesPayment,
  onCheckPayment: exampleShop.takesPayment,
  onDone: exampleApp.opensAnotherScreen,
  onTrack: exampleApp.opensAnotherScreen,
  onBack: exampleApp.opensAnotherScreen,
}

export function ExampleCheckout(changes: Partial<CheckoutSettings>) {
  return <CheckoutScreen {...exampleOrder} {...changes} />
}
