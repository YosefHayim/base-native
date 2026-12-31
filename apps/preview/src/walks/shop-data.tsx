import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { AddressSuggestion } from 'touchmade/address-search'
import type { IconName } from 'touchmade/icon'
import type {
  DeliveryProof,
  OrderArrival,
  TrackingStop,
} from 'touchmade/order-tracking-screen'
import type { CartItem } from 'touchmade/parts/cart-items'
import type { Coupon } from 'touchmade/parts/coupon-field-rules'
import { writeMoney } from 'touchmade/parts/money-text'
import type { OrderLine } from 'touchmade/parts/order-summary-sums'
import type { ProductOption, ProductVariant } from 'touchmade/product-options'
import type { StarCount } from 'touchmade/review-summary'
import type { SavedCard } from 'touchmade/saved-cards'
import type { SearchAnswer } from 'touchmade/search-screen'

import prices from '@/copy/buying-flow.json'
import {
  doorstepProof,
  trackingArrivals,
} from '@/docs/example-apps/shop-example'

import copy from './shop.json'
import { ProductPhoto } from './shop-photos'
import type { Stock } from './shop-rules'

// Everything that a server would send. Replace this file with your own.
export const shopWords = copy.words
export const shopHints = copy.hints
export const shopIdeas = copy.ideas
export const cards: readonly SavedCard[] = copy.cards
export const reasons = copy.reasons
export const today = copy.today
export const shopCurrency = prices.currency
export const shopLocale = prices.locale
export const firstOrderId = prices.orderId
export const TRAVEL_CARD = 'travel'
export const STUDIO_CARD = 'studio'
export const cardRefused = prices.declined

export function writeAmount(cents: number) {
  return writeMoney({ cents, currency: shopCurrency, locale: shopLocale })
}

export interface Review {
  id: string
  author: string
  stars: StarCount
  text: string
  detail: string
}

interface WrittenVariant {
  id: string
  valueId: string
  label: string
  valueLine?: string
  // As it stands in the cart and on the receipt.
  description: string
  price: number
  stock: number
  // When it comes back.
  note?: string
}

export interface Product {
  id: string
  title: string
  line: string
  optionId: string
  optionLabel: string
  variants: readonly WrittenVariant[]
  topics: readonly string[]
  reviews: readonly Review[]
}

export const products: readonly Product[] = copy.products.map(
  function readProduct(product): Product {
    return {
      ...product,
      reviews: product.reviews.map(function readReview(review) {
        return { ...review, stars: readStars(review.stars) }
      }),
    }
  },
)

// The numbers of a JSON file can be any number, and stars go from 1 to 5.
function readStars(stars: number): StarCount {
  if (stars == 1 || stars == 2 || stars == 3 || stars == 4) {
    return stars
  }

  return 5
}

const colors: Record<string, string> = copy.colors

export function findProduct(productId: string) {
  return products.find(function isIt({ id }) {
    return id == productId
  })
}

export function findVariant(variantId: string) {
  for (const product of products) {
    const foundVariant = product.variants.find(function isIt({ id }) {
      return id == variantId
    })

    if (foundVariant != null) {
      return { product, variant: foundVariant }
    }
  }

  return undefined
}

export function showPhoto(productId: string, valueId: string) {
  return <ProductPhoto color={colors[valueId] ?? ''} productId={productId} />
}

export function createCartItem(variantId: string): CartItem | null {
  const found = findVariant(variantId)

  if (found == null) {
    return null
  }

  const { product, variant } = found

  return {
    id: variant.id,
    title: product.title,
    description: variant.description,
    price: variant.price,
    quantity: 1,
    picture: showPhoto(product.id, variant.valueId),
  }
}

export function SmallPhoto({ children }: { children: ReactNode }) {
  return <View style={styles.smallPhoto}>{children}</View>
}

// The same things as an order lists them, each with its photo.
export function writePhotoLines(items: readonly CartItem[]): OrderLine[] {
  return items.map(function writeLine(item) {
    const { id, title, description = '', price, quantity, picture } = item
    const media = <SmallPhoto key={id}>{picture}</SmallPhoto>

    return { id, title, description, price, quantity, media }
  })
}

const styles = StyleSheet.create({
  smallPhoto: {
    width: 44,
    height: 44,
    overflow: 'hidden',
    borderRadius: 8,
  },
})

interface WrittenItem {
  variantId: string
  quantity: number
  priceBefore?: number
  savedForLater?: boolean
}

function readItems(writtenItems: readonly WrittenItem[]): CartItem[] {
  const items: CartItem[] = []

  for (const { variantId, ...change } of writtenItems) {
    const item = createCartItem(variantId)

    if (item != null) {
      items.push({ ...item, ...change })
    }
  }

  return items
}

export const firstCart = readItems(copy.firstCart)

export const firstStock = countFirstStock()

function countFirstStock(): Stock {
  const stockById: Record<string, number> = {}

  for (const { variants } of products) {
    for (const { id, stock } of variants) {
      stockById[id] = stock
    }
  }

  return stockById
}

export function writeOption(product: Product): ProductOption {
  const { optionId, optionLabel, variants } = product

  if (optionId == 'color') {
    return {
      id: optionId,
      label: optionLabel,
      layout: 'swatches',
      values: variants.map(function writeColor({ valueId, label }) {
        return { id: valueId, label, swatch: colors[valueId] ?? '' }
      }),
    }
  }

  return {
    id: optionId,
    label: optionLabel,
    layout: 'cards',
    values: variants.map(function writeSize({ valueId, label, valueLine }) {
      return { id: valueId, label, description: valueLine ?? '' }
    }),
  }
}

export function writeVariants(
  { optionId, variants }: Product,
  stock: Stock,
): ProductVariant[] {
  return variants.map(function writeVariant({ id, valueId, price, note }) {
    return {
      choice: { [optionId]: valueId },
      price,
      stock: stock[id] ?? 0,
      note,
    }
  })
}

const SEARCH_MILLISECONDS = 260

// Finds things by their name, their color and what is said about them.
export async function searchShop(
  text: string,
  stock: Stock,
): Promise<SearchAnswer> {
  await new Promise(function wait(finish) {
    setTimeout(finish, SEARCH_MILLISECONDS)
  })

  const typedText = text.toLowerCase().trim()

  const foundProducts = products.filter(function isFound(product) {
    const variantWords = product.variants.map(function readWords(variant) {
      return variant.description
    })
    const words = [product.title, product.line, ...variantWords].join(' ')

    return words.toLowerCase().includes(typedText)
  })

  // Whoever looks for sea green sees the sea green one, and not another glaze.
  const results = foundProducts.map(function writeResult(product) {
    const namedVariant = product.variants.find(function isNamed(variant) {
      return variant.description.toLowerCase().includes(typedText)
    })
    const shown = namedVariant ?? pickShownVariant(product, stock)

    return {
      id: shown.id,
      title: product.title,
      line: shown.description,
      value: writeAmount(shown.price),
      picture: showPhoto(product.id, shown.valueId),
    }
  })

  return {
    groups: [{ id: 'shelf', title: shopWords.searchResults, results }],
  }
}

// The first one that can be bought, or the first of all when none can.
export function pickShownVariant(
  product: Product,
  stock: Stock,
): WrittenVariant {
  const [firstVariant] = product.variants

  if (firstVariant == null) {
    throw new Error(`${product.title} has no variants.`)
  }

  const buyableVariant = product.variants.find(function isThere({ id }) {
    return stock[id] != 0
  })

  return buyableVariant ?? firstVariant
}

export interface ShopAddress {
  id: string
  title: string
  line: string
}

export const firstAddresses: readonly ShopAddress[] = prices.addresses

export interface Delivery {
  id: string
  title: string
  line: string
}

export const deliveries: readonly Delivery[] = copy.deliveries

export function findById<Listed extends { id: string }>(
  list: readonly Listed[],
  id: string | null,
): Listed | undefined {
  return list.find(function isIt(listed) {
    return listed.id == id
  })
}

// Stands in for the address service of the post.
export async function searchAddresses(
  text: string,
): Promise<readonly AddressSuggestion[]> {
  await new Promise(function wait(finish) {
    setTimeout(finish, SEARCH_MILLISECONDS)
  })

  const typedWords = text.toLowerCase().replaceAll(',', '').split(' ')

  const foundAddresses = copy.addressService.filter(function hasEveryWord({
    street,
    city,
    postalCode,
  }) {
    const words = `${street} ${city} ${postalCode}`.toLowerCase()

    return typedWords.every(function isInWords(typedWord) {
      return words.includes(typedWord)
    })
  })

  return foundAddresses.map(function writeSuggestion(address) {
    const { street, city, postalCode } = address

    return {
      id: postalCode,
      title: street,
      description: `${city}, ${postalCode}`,
      address,
    }
  })
}

interface DeliveryRoute {
  stops: readonly TrackingStop[]
  // When the shop heard of every stop, as it stands on the screen.
  times: readonly string[]
  arrivals: readonly OrderArrival[]
  // Who brings it, and between which stops.
  courier: { name: string; line: string; place: number } | null
  proof: DeliveryProof | null
}

const stopSigns: Record<string, IconName> = {
  packed: 'bag',
  depot: 'building',
  van: 'car',
  bike: 'bike',
  shelf: 'bag',
  door: 'home',
  handed: 'check',
}

const COURIER_NAME = prices.courier.name
const POST_COURIER_PLACE = 2
const BIKE_COURIER_PLACE = 1

export function readRoute(deliveryId: string): DeliveryRoute {
  if (deliveryId == 'bike') {
    return {
      stops: copy.bikeRoute.stops,
      times: copy.bikeRoute.times,
      arrivals: copy.bikeRoute.arrivals,
      courier: {
        name: COURIER_NAME,
        line: copy.bikeRoute.courierLine,
        place: BIKE_COURIER_PLACE,
      },
      proof: doorstepProof,
    }
  }

  if (deliveryId == 'shop') {
    return {
      stops: copy.shopRoute.stops,
      times: copy.shopRoute.times,
      arrivals: copy.shopRoute.arrivals,
      courier: null,
      proof: null,
    }
  }

  return {
    stops: prices.stops,
    times: prices.times,
    arrivals: prices.stops.map(function readArrival({ id }) {
      return trackingArrivals[id] ?? prices.arrival
    }),
    courier: { ...prices.courier, place: POST_COURIER_PLACE },
    proof: doorstepProof,
  }
}

// Nobody knows yet when it reaches the stops after this one.
export function listStops(
  { stops }: DeliveryRoute,
  stopPlace: number,
): TrackingStop[] {
  return stops.map(function hideFuture(stop, place) {
    const sign = stopSigns[stop.id] ?? 'car'

    if (place > stopPlace) {
      return { id: stop.id, title: stop.title, sign }
    }

    return { ...stop, sign }
  })
}

export interface ShopReturn {
  id: string
  itemIds: readonly string[]
  cents: number
}

export interface Order {
  id: string
  items: readonly CartItem[]
  coupon: Coupon | null
  address: ShopAddress
  deliveryId: string
  cardId: string
  orderedOn: string
  stopPlace: number
  // Set for an order from before, which has arrived long ago.
  arrivedOn?: string
  sentBack: ShopReturn | null
}

const [homeAddress] = prices.addresses

const usualOrder = {
  coupon: null,
  address: homeAddress ?? { id: 'home', title: '', line: '' },
  deliveryId: 'post',
  cardId: 'everyday',
  sentBack: null,
}

export const oldOrder: Order = {
  ...usualOrder,
  id: copy.oldOrder.id,
  items: readItems(copy.oldOrder.items),
  orderedOn: copy.oldOrder.orderedOn,
  arrivedOn: copy.oldOrder.arrivedOn,
  stopPlace: prices.stops.length - 1,
}

export const firstOrder: Order = {
  ...usualOrder,
  id: firstOrderId,
  items: readItems(copy.firstOrder),
  orderedOn: today,
  stopPlace: 0,
}

export function nameCard(cardId: string) {
  const card = findById(cards, cardId)

  if (card == null) {
    return ''
  }

  return `${card.brand} •• ${card.lastDigits}`
}

export const courierTalk = {
  first: copy.courierFirst,
  answers: copy.courierAnswers,
  firstTime: copy.courierTime,
  newTime: copy.newTime,
}
