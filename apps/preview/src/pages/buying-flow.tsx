import {
  type CartItem,
  CartScreen,
  type CheckedOutCart,
} from 'base-native/cart-screen'
import {
  type CheckoutPayment,
  CheckoutScreen,
  type OrderAmounts,
} from 'base-native/checkout-screen'
import {
  type DeliveryProof,
  type OrderCourier,
  OrderTrackingScreen,
} from 'base-native/order-tracking-screen'
import { ScreenButton } from 'base-native/screen-button'
import { ScreenFrame } from 'base-native/screen-frame'
import { ScreenRow, ScreenRowGroup } from 'base-native/screen-row'
import { useState } from 'react'
import { View } from 'react-native'

import copy from '@/copy/buying-flow.json'
import { waitLikeANetwork } from '@/docs/example-app'
import {
  addUpLines,
  doorstepProof,
  exampleShop,
  listStopsWithSigns,
  shopItems,
  trackedThings,
  trackingArrivals,
  writeOrderLines,
} from '@/docs/shop-example'
import { DeliveryMapPicture } from '@/docs/shop-pictures'

type BuyingStep =
  | 'cart'
  | 'checkout'
  | 'address'
  | 'delivery'
  | 'payment'
  | 'tracking'
  | 'elsewhere'

interface BuyingFlowProps {
  startsAt: 'cart' | 'checkout' | 'tracking'
}

const firstOrder: CheckedOutCart = {
  items: shopItems.slice(0, 2),
  coupon: null,
  total: 0,
}

// The three screens as one small shop. Nothing on them leads nowhere.
export function BuyingFlow({ startsAt }: BuyingFlowProps) {
  const [step, setStep] = useState<BuyingStep>(startsAt)
  const [stepBefore, setStepBefore] = useState<BuyingStep>(startsAt)
  const [items, setItems] = useState<CartItem[]>(shopItems)
  const [order, setOrder] = useState(firstOrder)
  const [orderNumber, setOrderNumber] = useState(Number(copy.orderId))
  const [address, setAddress] = useState(copy.addresses[0])
  const [delivery, setDelivery] = useState(copy.deliveries[0])
  const [payment, setPayment] = useState(copy.payments[0])
  // Kept here, because the checkout goes away while somebody picks a card.
  const [paymentState, setPaymentState] = useState<CheckoutPayment>()
  const [stopPlace, setStopPlace] = useState(0)

  function openElsewhere() {
    setStepBefore(step)
    setStep('elsewhere')
  }

  function openCart() {
    setStep('cart')
  }

  function openCheckout() {
    setStep('checkout')
  }

  async function checkOut(cart: CheckedOutCart) {
    await waitLikeANetwork()
    setOrder(cart)
    setStep('checkout')
  }

  function finishOrder() {
    setItems(shopItems)
    setPaymentState(undefined)
    setOrderNumber(orderNumber + 1)
    setStopPlace(0)
    setStep('cart')
  }

  switch (step) {
    case 'cart':
      return (
        <CartScreen
          currency={copy.currency}
          defaultCoupon={order.coupon}
          delivery={copy.deliveryCents}
          freeDeliveryFrom={copy.freeDeliveryFrom}
          items={items}
          locale={copy.locale}
          onCheckCoupon={exampleShop.checkCoupon}
          onCheckout={checkOut}
          onItemsChange={setItems}
          onOpenItem={openElsewhere}
          onShop={function fillCart() {
            setItems(shopItems)
          }}
        />
      )

    case 'checkout':
      return (
        <CheckoutScreen
          address={address ?? null}
          amounts={writeAmounts(order, delivery)}
          currency={copy.currency}
          delivery={delivery ?? null}
          locale={copy.locale}
          note={copy.note}
          orderId={String(orderNumber)}
          payment={payment ?? null}
          {...(paymentState != null && { defaultPaymentState: paymentState })}
          onAddress={function openAddresses() {
            setStep('address')
          }}
          onBack={openCart}
          onCheckPayment={exampleShop.takesPayment}
          onDelivery={function openDeliveries() {
            setStep('delivery')
          }}
          onDone={finishOrder}
          onPay={pickPaymentAnswer(payment?.id)}
          onPayment={function openPayments() {
            setStep('payment')
          }}
          onPaymentChange={setPaymentState}
          onTrack={function openTracking() {
            setStep('tracking')
          }}
        />
      )

    case 'address':
      return (
        <ChoiceScreen
          choices={copy.addresses}
          chosenId={address?.id}
          title={copy.addressTitle}
          onBack={openCheckout}
          onChoose={function chooseAddress(chosenId) {
            setAddress(findChoice(copy.addresses, chosenId))
            openCheckout()
          }}
        />
      )

    case 'delivery':
      return (
        <ChoiceScreen
          choices={copy.deliveries}
          chosenId={delivery?.id}
          title={copy.deliveryTitle}
          onBack={openCheckout}
          onChoose={function chooseDelivery(chosenId) {
            setDelivery(findChoice(copy.deliveries, chosenId))
            openCheckout()
          }}
        />
      )

    case 'payment':
      return (
        <ChoiceScreen
          choices={copy.payments}
          chosenId={payment?.id}
          title={copy.paymentTitle}
          onBack={openCheckout}
          onChoose={function choosePayment(chosenId) {
            setPayment(findChoice(copy.payments, chosenId))
            openCheckout()
          }}
        />
      )

    case 'tracking':
      return (
        <ExampleTracking
          orderNumber={String(orderNumber)}
          stopPlace={stopPlace}
          onBack={finishOrder}
          onElsewhere={openElsewhere}
          onStopChange={setStopPlace}
        />
      )

    default:
      return (
        <ScreenFrame
          backLabel={copy.back}
          footer={
            <ScreenButton
              label={copy.back}
              variant="outline"
              onPress={function goBack() {
                setStep(stepBefore)
              }}
            />
          }
          line={copy.elsewhereLine}
          title={copy.elsewhereTitle}
        />
      )
  }
}

type ExampleDelivery = (typeof copy.deliveries)[number]

function writeAmounts(
  { items, coupon }: CheckedOutCart,
  delivery: ExampleDelivery | undefined,
): OrderAmounts {
  const isFree =
    delivery?.id == 'post' && addUpLines(items) >= copy.freeDeliveryFrom
  let deliveryCents = delivery?.price ?? null

  if (isFree) {
    deliveryCents = 0
  }

  const lines = writeOrderLines(items)

  if (coupon == null) {
    return { lines, delivery: deliveryCents }
  }

  return {
    lines,
    discounts: [{ id: 'coupon', label: coupon.code, savings: coupon.savings }],
    delivery: deliveryCents,
  }
}

function pickPaymentAnswer(paymentId: string | undefined) {
  switch (paymentId) {
    case 'declined':
      return exampleShop.declinesPayment

    case 'lost':
      return exampleShop.losesConnection

    default:
      return exampleShop.takesPayment
  }
}

interface Choice {
  id: string
  title: string
  line: string
}

function findChoice<Chosen extends Choice>(
  choices: readonly Chosen[],
  chosenId: string,
) {
  return choices.find(function isChosen(choice) {
    return choice.id == chosenId
  })
}

interface ChoiceScreenProps {
  title: string
  choices: readonly Choice[]
  chosenId: string | undefined
  onChoose: (chosenId: string) => void
  onBack: () => void
}

function ChoiceScreen({
  title,
  choices,
  chosenId,
  onChoose,
  onBack,
}: ChoiceScreenProps) {
  return (
    <ScreenFrame backLabel={copy.back} title={title} onBack={onBack}>
      <View accessibilityRole="radiogroup">
        <ScreenRowGroup>
          {choices.map(function showChoice(choice) {
            return (
              <ScreenRow
                key={choice.id}
                line={choice.line}
                selected={choice.id == chosenId}
                title={choice.title}
                onPress={function choose() {
                  onChoose(choice.id)
                }}
              />
            )
          })}
        </ScreenRowGroup>
      </View>
    </ScreenFrame>
  )
}

interface ExampleTrackingProps {
  orderNumber: string
  stopPlace: number
  onStopChange: (stopPlace: number) => void
  onElsewhere: () => void
  onBack: () => void
}

const VAN_PLACE = 2

function ExampleTracking({
  orderNumber,
  stopPlace,
  onStopChange,
  onElsewhere,
  onBack,
}: ExampleTrackingProps) {
  const stopId = copy.stops[stopPlace]?.id ?? ''
  const lastPlace = copy.stops.length - 1
  let courier: OrderCourier | undefined
  let proof: DeliveryProof | undefined

  if (stopPlace == VAN_PLACE) {
    courier = copy.courier
  }

  if (stopPlace == lastPlace) {
    proof = doorstepProof
  }

  // Every look finds the parcel one stop further.
  async function lookAgain() {
    await waitLikeANetwork()
    onStopChange(Math.min(stopPlace + 1, lastPlace))
  }

  return (
    <OrderTrackingScreen
      arrival={trackingArrivals[stopId] ?? copy.arrival}
      courier={courier}
      currentStopId={stopId}
      map={courier != null && <DeliveryMapPicture />}
      orderNumber={orderNumber}
      proof={proof}
      stops={listStopsWithSigns(stopId)}
      things={trackedThings}
      updatedAt={copy.times[stopPlace]}
      onBack={onBack}
      onCall={onElsewhere}
      onHelp={onElsewhere}
      onMessage={onElsewhere}
      onRefresh={lookAgain}
    />
  )
}
