import { useEffect, useEffectEvent, useRef, useState } from 'react'

import {
  answerPayment,
  type CheckoutPayment,
  type PaymentAnswer,
  readPaymentAnswer,
  reopenPayment,
  startCheck,
  startPayment,
  writePaymentId,
} from './checkout-payment'

export interface PaymentRequest {
  // Your server must charge every id only once, or somebody can pay twice. Give
  // it to your payment service as the idempotency key.
  paymentId: string
  // Exactly what the button said, in cents.
  total: number
}

export type AskAboutPayment<Asked> = (asked: Asked) => Promise<PaymentAnswer>

interface CheckoutPaymentSettings {
  // Another order needs a hook of its own, so give the screen a key.
  orderId: string
  defaultPayment: CheckoutPayment | undefined
  offline: boolean
  onPay: AskAboutPayment<PaymentRequest>
  onCheckPayment: AskAboutPayment<string>
  onPaymentChange: ((payment: CheckoutPayment) => void) | undefined
}

export function useCheckoutPayment({
  orderId,
  defaultPayment,
  offline,
  onPay,
  onCheckPayment,
  onPaymentChange,
}: CheckoutPaymentSettings) {
  const [payment, setPayment] = useState(function reopen() {
    return reopenPayment(defaultPayment, orderId)
  })
  // A second press can come before React shows the first one.
  const latestPayment = useRef(payment)
  const isOpen = useRef(true)

  useEffect(function rememberWhetherItIsOpen() {
    isOpen.current = true

    return function close() {
      isOpen.current = false
    }
  }, [])

  function changePayment(nextPayment: CheckoutPayment) {
    // An answer that comes after the screen closed could take the place of the
    // next order. What the app kept is asked about when this one opens again.
    if (isOpen.current == false) {
      return
    }

    latestPayment.current = nextPayment
    setPayment(nextPayment)
    onPaymentChange?.(nextPayment)
  }

  async function check() {
    const checking = startCheck(latestPayment.current)

    if (checking == latestPayment.current) {
      return
    }

    changePayment(checking)

    const answer = await askSafely(function askServer() {
      return onCheckPayment(writePaymentId(checking))
    })

    changePayment(answerPayment(latestPayment.current, answer))
  }

  async function pay(total: number) {
    const paying = startPayment(latestPayment.current, total)

    if (paying == latestPayment.current) {
      return
    }

    changePayment(paying)

    const answer = await askSafely(function askServer() {
      return onPay({ paymentId: writePaymentId(paying), total })
    })

    changePayment(answerPayment(latestPayment.current, answer))

    if (answer.status == 'unsure' && isOpen.current) {
      await check()
    }
  }

  const checkWhenOnline = useEffectEvent(check)

  // Also after the app was closed in the middle of a payment.
  useEffect(
    function checkOpenPayment() {
      if (offline == false) {
        checkWhenOnline()
      }
    },
    [offline],
  )

  return { payment, pay, check }
}

// Without a clear answer nobody knows what happened, so it is never "it failed".
async function askSafely(
  ask: () => Promise<PaymentAnswer>,
): Promise<PaymentAnswer> {
  try {
    const answer = await ask()

    return readPaymentAnswer(answer)
  } catch {
    return { status: 'unsure' }
  }
}
