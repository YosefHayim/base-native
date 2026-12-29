import type { CheckoutPayment } from './checkout-payment'
import type { CheckoutWords } from './checkout-screen-words'

interface CheckoutNews {
  payment: CheckoutPayment
  // Already written, such as $84.20.
  amount: string
  amountBefore: string | null
  // Something is missing, or there is no connection.
  problem: string | null
  words: CheckoutWords
}

// What a screen reader says after a change. While nothing happened yet, it is
// empty. The screen of a finished order speaks for itself.
export function writeCheckoutNews({
  payment,
  amount,
  amountBefore,
  problem,
  words,
}: CheckoutNews): string {
  switch (payment.status) {
    case 'paid':
      return ''

    case 'paying':
      return `${words.paying.replace('{amount}', amount)}. ${words.payingLine}`

    case 'unsure':
    case 'checking':
      return `${words.unsure}. ${words.unsureLine}`
  }

  if (problem != null) {
    return problem
  }

  if (payment.status == 'declined') {
    return payment.message ?? words.declined
  }

  if (payment.status == 'not-charged') {
    return words.notCharged
  }

  if (amountBefore != null) {
    const before = words.totalBefore.replace('{amount}', amountBefore)

    return `${before}. ${words.pay.replace('{amount}', amount)}`
  }

  return ''
}
