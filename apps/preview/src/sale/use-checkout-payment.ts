import { useEffect, useState } from 'react'

import { isCheckoutId } from './checkout-id'
import { askCheckout, followPayment, type PaymentEnd } from './follow-payment'

export type PaymentState = 'checking' | PaymentEnd

export function useCheckoutPayment(checkoutId: string | null) {
  const [payment, setPayment] = useState<PaymentState>('checking')

  useEffect(
    function followCheckout() {
      // Still unknown while the page is being built.
      if (checkoutId == null) {
        return
      }

      if (isCheckoutId(checkoutId) == false) {
        window.location.replace('/pricing')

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
        })

        if (leaving.signal.aborted == false) {
          setPayment(end)
        }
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
