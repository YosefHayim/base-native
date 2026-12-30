import { useEffect, useState } from 'react'

import { isCheckoutId } from './checkout-id'
import { askCheckout, followPayment, type WaitingState } from './follow-payment'
import { forgetFailedPayment, leaveForPricing } from './payment-failed'

export type PaymentState =
  { status: WaitingState } | { status: 'paid'; firstName: string }

export function useCheckoutPayment(checkoutId: string | null) {
  const [payment, setPayment] = useState<PaymentState>({ status: 'checking' })

  useEffect(
    function followCheckout() {
      // Still unknown while the page is being built.
      if (checkoutId == null) {
        return
      }

      if (isCheckoutId(checkoutId) == false) {
        leaveForPricing({ hasFailed: false })

        return
      }

      const id = checkoutId
      const leaving = new AbortController()

      // Once the page is left, a pause never ends, so nothing more is asked.
      function wait(milliseconds: number) {
        return new Promise<void>(function pause(finish) {
          const timer = setTimeout(finish, milliseconds)

          leaving.signal.addEventListener('abort', function stopAsking() {
            clearTimeout(timer)
          })
        })
      }

      async function showPayment() {
        const end = await followPayment({
          ask: function ask() {
            return askCheckout(id, leaving.signal)
          },
          wait,
          show: function show(status) {
            setPayment({ status })
          },
        })

        if (leaving.signal.aborted) {
          return
        }

        if (end.status == 'none') {
          leaveForPricing({ hasFailed: end.hasFailed })

          return
        }

        forgetFailedPayment()
        setPayment(end)
      }

      void showPayment()

      return function leavePage() {
        leaving.abort()
      }
    },
    [checkoutId],
  )

  return payment
}
