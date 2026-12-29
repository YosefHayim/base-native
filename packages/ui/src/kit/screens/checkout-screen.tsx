import { useState } from 'react'
import { type CheckoutChoice, CheckoutScreen } from 'touchmade/checkout-screen'

import { checkPayment, loadCheckout, pay } from '../data/checkout-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function CheckoutPage({
  insets,
  openScreen,
  goBack,
  goHome,
}: KitScreenProps) {
  const [addressPresses, setAddressPresses] = useState(0)
  const [deliveryPresses, setDeliveryPresses] = useState(0)
  const [paymentPresses, setPaymentPresses] = useState(0)
  const { loaded: checkout, hasFailed, tryAgain } = useLoaded(loadCheckout)

  // Each of these can open your own screen instead.
  function handleAddress() {
    setAddressPresses(addressPresses + 1)
  }

  function handleDelivery() {
    setDeliveryPresses(deliveryPresses + 1)
  }

  function handlePayment() {
    setPaymentPresses(paymentPresses + 1)
  }

  function handleTrack() {
    openScreen('order-tracking-screen')
  }

  if (checkout == null) {
    return (
      <WaitingScreen
        hasFailed={hasFailed}
        insets={insets}
        onBack={goBack}
        onRetry={tryAgain}
      />
    )
  }

  return (
    <CheckoutScreen
      address={pickChoice(checkout.addresses, addressPresses)}
      amounts={checkout.amounts}
      currency={checkout.currency}
      delivery={pickChoice(checkout.deliveries, deliveryPresses)}
      insets={insets}
      orderId={checkout.orderId}
      orderNumber={checkout.orderNumber}
      payment={pickChoice(checkout.payments, paymentPresses)}
      onAddress={handleAddress}
      onBack={goBack}
      onCheckPayment={checkPayment}
      onDelivery={handleDelivery}
      onDone={goHome}
      onPay={pay}
      onPayment={handlePayment}
      onTrack={handleTrack}
    />
  )
}

// After the last one comes the first one again.
function pickChoice(choices: readonly CheckoutChoice[], presses: number) {
  return choices[presses % choices.length] ?? null
}
