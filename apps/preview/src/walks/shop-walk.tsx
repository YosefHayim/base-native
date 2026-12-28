import { useEffect, useEffectEvent, useLayoutEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import { CartScreen } from 'touchmade/cart-screen'
import { type CheckoutChoice, CheckoutScreen } from 'touchmade/checkout-screen'
import type { ScreenInsets } from 'touchmade/screen-frame'
import { SearchScreen } from 'touchmade/search-screen'

import { exampleApp, waitLikeANetwork } from '@/docs/example-app'

import { type MovesLike, pickOwnMoves } from './screen-movements'
import { type ScreenMoves, ScreenStack, useScreenStack } from './screen-stack'
import { AddressScreen, DeliveryScreen, PaymentScreen } from './shop-choices'
import { CourierChat } from './shop-courier-chat'
import {
  cardRefused,
  deliveries,
  findById,
  findProduct,
  findVariant,
  firstOrderId,
  nameCard,
  readRoute,
  STUDIO_CARD,
  searchShop,
  shopCurrency,
  shopHints,
  shopIdeas,
  shopLocale,
  shopWords,
  TRAVEL_CARD,
  writePhotoLines,
} from './shop-data'
import { ShopFront } from './shop-front'
import {
  OrderDetails,
  PaidScreen,
  ReceiptScreen,
  SendBackScreen,
  SentBackScreen,
  TrackingScreen,
} from './shop-orders'
import { ProductScreen } from './shop-product'
import {
  readDeliveryPrice,
  readFreeDeliveryFrom,
  writeOrderAmounts,
} from './shop-rules'
import { type Shop, type ShopStart, useShop } from './use-shop'

type ShopScreen =
  | { name: 'shop' | 'search' | 'cart' | 'checkout' }
  | { name: 'address' | 'delivery' | 'payment' }
  | { name: 'product'; productId: string }
  | { name: 'paid' | 'tracking' | 'courier'; orderId: string }
  | { name: 'order' | 'receipt' | 'send-back' | 'sent-back'; orderId: string }

type ShopMoves = ScreenMoves<ShopScreen>
type OrderScreenName = Extract<ShopScreen, { orderId: string }>['name']

interface OrderPlace {
  orderId: string
  moves: ShopMoves
  insets: ScreenInsets
}

interface ShopWalkProps {
  startsAt: ShopStart
  insets: ScreenInsets
  // Whether somebody has left the screen where the app started.
  onAwayChange: (isAway: boolean) => void
  // What to try on the screen in front. Empty when it speaks for itself.
  onHintChange: (hint: string) => void
  // The way this device moves its screens.
  movesLike?: MovesLike
  // For a back button outside the app, as in a browser. Null: nothing to leave.
  onBackChange?: (goBack: (() => void) | null) => void
}

// One small shop: from the shelf to the door, and back again.
export function ShopWalk({
  startsAt,
  insets,
  onAwayChange,
  onHintChange,
  movesLike = pickOwnMoves(),
  onBackChange,
}: ShopWalkProps) {
  const shop = useShop(startsAt)
  const isPaying =
    shop.payment?.status == 'paying' || shop.payment?.status == 'checking'

  // Nobody leaves while the money is on its way.
  function canLeave(screen: ShopScreen) {
    return screen.name != 'checkout' || isPaying == false
  }

  const stack = useScreenStack(listFirstScreens(startsAt), { canLeave })
  const isAway = stack.isAtStart == false
  const hint = pickHint(stack.topScreen)
  const canGoBack =
    stack.canGoBack && stack.topScreen != null && canLeave(stack.topScreen)

  const tellAway = useEffectEvent(onAwayChange)
  const tellHint = useEffectEvent(onHintChange)
  const tellBack = useEffectEvent(function tellBack(
    isWayOpen: boolean,
    topScreenId: number | undefined,
  ) {
    if (isWayOpen == false) {
      onBackChange?.(null)
      return
    }

    onBackChange?.(function goBack() {
      stack.close(topScreenId)
    })
  })

  useEffect(
    function followAway() {
      tellAway(isAway)
    },
    [isAway],
  )

  useLayoutEffect(
    function followHint() {
      tellHint(hint)
    },
    [hint],
  )

  useEffect(
    function followBack() {
      tellBack(canGoBack, stack.topId)
    },
    [canGoBack, stack.topId],
  )

  // The screen below, which one press back leads to.
  const screenBelow = stack.stack.open.at(-2)?.screen.name

  function showScreen(
    screen: ShopScreen,
    moves: ShopMoves,
    screenInsets: ScreenInsets,
  ) {
    const frame = { insets: screenInsets, onBack: moves.goBack }

    // Somebody who came from the cart goes back to it, not to a second one.
    function openCart() {
      if (screenBelow == 'cart') {
        moves.goBack()
        return
      }

      moves.open({ name: 'cart' })
    }

    function openProduct(productId: string) {
      moves.open({ name: 'product', productId })
    }

    // Opens the product with this glaze or size already chosen.
    function openVariant(variantId: string) {
      const found = findVariant(variantId)

      if (found != null) {
        shop.chooseValue(found.product.id, found.variant.valueId)
        openProduct(found.product.id)
      }
    }

    switch (screen.name) {
      case 'shop':
        return (
          <ShopFront
            insets={screenInsets}
            shop={shop}
            onOpenCart={openCart}
            onOpenOrder={function openOrder(orderId) {
              moves.open({ name: 'tracking', orderId })
            }}
            onOpenProduct={openProduct}
            onSearch={function openSearch() {
              moves.open({ name: 'search' })
            }}
          />
        )

      case 'search':
        return (
          <SearchScreen
            {...frame}
            ideas={shopIdeas}
            recent={shop.recentSearches}
            onOpen={openVariant}
            onRecentChange={shop.keepSearches}
            onSearch={function search({ text }) {
              return searchShop(text, shop.stock)
            }}
          />
        )

      case 'product': {
        const product = findProduct(screen.productId)

        if (product == null) {
          return null
        }

        return (
          <ProductScreen
            {...frame}
            product={product}
            shop={shop}
            onOpenCart={openCart}
          />
        )
      }

      case 'cart':
        return (
          <Cart
            {...frame}
            shop={shop}
            onCheckout={function openCheckout() {
              moves.open({ name: 'checkout' })
            }}
            onOpenItem={openVariant}
            onShop={function openShop() {
              if (screenBelow == 'shop') {
                moves.goBack()
                return
              }

              moves.startOver({ name: 'shop' })
            }}
          />
        )

      case 'checkout':
        return <Checkout {...frame} moves={moves} shop={shop} />

      case 'address':
        return <AddressScreen {...frame} shop={shop} />

      case 'delivery':
        return <DeliveryScreen {...frame} shop={shop} />

      case 'payment':
        return <PaymentScreen {...frame} shop={shop} />

      default:
        return showOrderScreen(screen.name, {
          orderId: screen.orderId,
          moves,
          insets: screenInsets,
        })
    }
  }

  function showOrderScreen(
    name: OrderScreenName,
    { orderId, moves, insets: screenInsets }: OrderPlace,
  ) {
    const order = shop.findOrder(orderId)

    if (order == null) {
      return null
    }

    const frame = { order, insets: screenInsets }

    function openNext(nextName: OrderScreenName) {
      return function openIt() {
        moves.open({ name: nextName, orderId })
      }
    }

    switch (name) {
      case 'paid':
        return (
          <PaidScreen
            {...frame}
            onFollow={openNext('tracking')}
            onShop={function openShop() {
              moves.startOver({ name: 'shop' })
            }}
          />
        )

      case 'tracking':
        return (
          <TrackingScreen
            {...frame}
            onBack={moves.goBack}
            onLookAgain={function lookAgain() {
              return shop.lookAgain(order)
            }}
            onOpenOrder={openNext('order')}
            onWrite={openNext('courier')}
          />
        )

      case 'courier': {
        const { courier } = readRoute(order.deliveryId)

        if (courier == null) {
          return null
        }

        return (
          <CourierChat
            courier={courier}
            insets={screenInsets}
            onBack={moves.goBack}
          />
        )
      }

      case 'order':
        return (
          <OrderDetails
            {...frame}
            onBack={moves.goBack}
            onOpenReceipt={openNext('receipt')}
            onSendBack={openNext('send-back')}
          />
        )

      case 'receipt':
        return <ReceiptScreen {...frame} onBack={moves.goBack} />

      case 'send-back':
        return (
          <SendBackScreen
            {...frame}
            onBack={moves.goBack}
            onSent={function finish(sentBack) {
              shop.sendBack(orderId, sentBack)
              moves.replace({ name: 'sent-back', orderId })
            }}
          />
        )

      case 'sent-back':
        return <SentBackScreen {...frame} onDone={moves.goBack} />
    }
  }

  return (
    <View style={looks.app}>
      <ScreenStack
        insets={insets}
        movesLike={movesLike}
        nameScreen={nameScreen}
        showScreen={showScreen}
        stack={stack}
      />
    </View>
  )
}

function listFirstScreens(startsAt: ShopStart): ShopScreen[] {
  switch (startsAt) {
    case 'shop':
      return [{ name: 'shop' }]

    case 'cart':
      return [{ name: 'shop' }, { name: 'cart' }]

    case 'checkout':
      return [{ name: 'shop' }, { name: 'cart' }, { name: 'checkout' }]

    case 'tracking':
      return [{ name: 'shop' }, { name: 'tracking', orderId: firstOrderId }]
  }
}

function pickHint(screen: ShopScreen | undefined) {
  switch (screen?.name) {
    case 'cart':
      return shopHints.cart

    case 'checkout':
    case 'payment':
      return shopHints.payment

    case 'tracking':
      return shopHints.tracking

    default:
      return ''
  }
}

// What a screen reader says when a screen opens.
function nameScreen(screen: ShopScreen): string {
  switch (screen.name) {
    case 'shop':
      return shopWords.shop

    case 'search':
      return shopWords.search

    case 'product':
      return findProduct(screen.productId)?.title ?? ''

    case 'cart':
      return shopWords.cart

    case 'checkout':
      return shopWords.checkout

    case 'address':
      return shopWords.address

    case 'delivery':
      return shopWords.deliveryTitle

    case 'payment':
      return shopWords.payment

    case 'paid':
      return shopWords.paid

    case 'courier':
      return shopWords.courier

    case 'receipt':
      return shopWords.receipt

    case 'send-back':
      return shopWords.returnTitle

    case 'sent-back':
      return shopWords.returnBooked

    case 'tracking':
      return shopWords.tracking.replace('{number}', screen.orderId)

    case 'order':
      return shopWords.order.replace('{number}', screen.orderId)
  }
}

interface CartProps {
  shop: Shop
  insets: ScreenInsets
  onCheckout: () => void
  onOpenItem: (variantId: string) => void
  onShop: () => void
  onBack: () => void
}

function Cart({
  shop,
  insets,
  onCheckout,
  onOpenItem,
  onShop,
  onBack,
}: CartProps) {
  const freeDeliveryFrom = readFreeDeliveryFrom(shop.deliveryId)

  return (
    <CartScreen
      currency={shopCurrency}
      defaultCoupon={shop.coupon}
      delivery={readDeliveryPrice(shop.deliveryId)}
      insets={insets}
      items={shop.items}
      locale={shopLocale}
      onBack={onBack}
      onCheckCoupon={shop.checkCoupon}
      onCheckout={async function checkOut(cart) {
        await waitLikeANetwork()
        shop.startCheckout(cart)
        onCheckout()
      }}
      onItemsChange={shop.changeItems}
      onOpenItem={onOpenItem}
      onShop={onShop}
      {...(freeDeliveryFrom != null && { freeDeliveryFrom })}
    />
  )
}

interface CheckoutProps {
  shop: Shop
  moves: ShopMoves
  insets: ScreenInsets
  onBack: () => void
}

function Checkout({ shop, moves, insets, onBack }: CheckoutProps) {
  const { checkout, address, cardId, deliveryId, payment } = shop

  // The checkout still says that it pays while the next screen comes over it.
  async function takePayment() {
    await waitLikeANetwork()
    shop.placeOrder()
    moves.startOver({ name: 'paid', orderId: checkout.orderId })
    await exampleApp.neverAnswers()

    return { status: 'paid' as const }
  }

  async function pay() {
    if (cardId == TRAVEL_CARD) {
      await waitLikeANetwork()

      return { status: 'declined' as const, message: cardRefused }
    }

    if (cardId == STUDIO_CARD) {
      await exampleApp.losesConnection()
    }

    return takePayment()
  }

  let chosenCard: CheckoutChoice | null = null

  if (cardId != null) {
    chosenCard = { title: nameCard(cardId) }
  }

  return (
    <CheckoutScreen
      address={address ?? null}
      amounts={{
        ...writeOrderAmounts(checkout, deliveryId),
        lines: writePhotoLines(checkout.items),
      }}
      currency={shopCurrency}
      delivery={findById(deliveries, deliveryId) ?? null}
      insets={insets}
      locale={shopLocale}
      note={shopWords.checkoutNote}
      orderId={checkout.orderId}
      payment={chosenCard}
      onAddress={function openAddresses() {
        moves.open({ name: 'address' })
      }}
      onBack={onBack}
      onCheckPayment={takePayment}
      onDelivery={function openDeliveries() {
        moves.open({ name: 'delivery' })
      }}
      onDone={onBack}
      onPay={pay}
      onPayment={function openPayments() {
        moves.open({ name: 'payment' })
      }}
      onPaymentChange={shop.changePayment}
      {...(payment != null && { defaultPaymentState: payment })}
    />
  )
}

const looks = StyleSheet.create({
  app: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    overflow: 'hidden',
  },
})
