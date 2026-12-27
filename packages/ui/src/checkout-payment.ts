// What your server knows about one payment.
export type PaymentAnswer =
  | { status: 'paid' }
  // The bank said no, and nothing was charged.
  | { status: 'declined'; message: string }
  // It never arrived, so nothing was charged.
  | { status: 'not-charged' }
  // Nobody knows yet. Ask again later.
  | { status: 'unsure' }

export type CheckoutPaymentStatus =
  | 'ready'
  | 'paying'
  | 'unsure'
  | 'checking'
  | 'not-charged'
  | 'declined'
  | 'paid'

export interface CheckoutPayment {
  status: CheckoutPaymentStatus
  // Counts up only after the bank said no.
  attempt: number
  // Why the bank said no.
  message?: string
}

export const FIRST_PAYMENT: CheckoutPayment = { status: 'ready', attempt: 1 }

// A server that gets the same id twice charges once. So a payment that may have
// arrived is always sent again under its old id.
export function writePaymentId(orderId: string, payment: CheckoutPayment) {
  return `${orderId}-${payment.attempt}`
}

// While nobody knows how the last payment ended, there is no second one.
export function canPay({ status }: CheckoutPayment): boolean {
  return status == 'ready' || status == 'declined' || status == 'not-charged'
}

// The phone was closed in the middle. Nobody knows how that payment ended.
export function reopenPayment(payment: CheckoutPayment): CheckoutPayment {
  if (payment.status == 'paying' || payment.status == 'checking') {
    return { status: 'unsure', attempt: payment.attempt }
  }

  return payment
}

export function startPayment(payment: CheckoutPayment): CheckoutPayment {
  if (canPay(payment) == false) {
    return payment
  }

  return { status: 'paying', attempt: payment.attempt }
}

export function startCheck(payment: CheckoutPayment): CheckoutPayment {
  if (payment.status != 'unsure') {
    return payment
  }

  return { status: 'checking', attempt: payment.attempt }
}

export function answerPayment(
  payment: CheckoutPayment,
  answer: PaymentAnswer,
): CheckoutPayment {
  // An answer that comes too late never takes a paid order back.
  if (payment.status == 'paid') {
    return payment
  }

  if (answer.status == 'declined') {
    const { message } = answer

    return { status: 'declined', attempt: payment.attempt + 1, message }
  }

  return { status: answer.status, attempt: payment.attempt }
}
