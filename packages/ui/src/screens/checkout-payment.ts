// What your server knows about one payment.
export type PaymentAnswer =
  | { status: 'paid' }
  // The bank said no, and nothing was charged.
  | { status: 'declined'; message?: string }
  // It never arrived and can't arrive any more, so nothing was charged.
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
  orderId: string
  // Which try this is. Together with the order it is the id of the payment.
  attempt: number
  // The cents this try asks for. Null until somebody pays.
  total: number | null
  // Why the bank said no.
  message?: string
}

export function createFirstPayment(orderId: string): CheckoutPayment {
  return { status: 'ready', orderId, attempt: 1, total: null }
}

export function writePaymentId({ orderId, attempt }: CheckoutPayment) {
  return `${orderId}-${attempt}`
}

// While nobody knows how the last payment ended, there is no second one.
export function canPay({ status }: CheckoutPayment): boolean {
  return status == 'ready' || status == 'declined' || status == 'not-charged'
}

// What the app kept. A payment that was still open when the phone closed is
// asked about, and what belongs to another order is left alone.
export function reopenPayment(
  keptPayment: CheckoutPayment | undefined,
  orderId: string,
): CheckoutPayment {
  if (keptPayment == null || keptPayment.orderId != orderId) {
    return createFirstPayment(orderId)
  }

  if (keptPayment.status == 'paying' || keptPayment.status == 'checking') {
    return { ...keptPayment, status: 'unsure' }
  }

  return keptPayment
}

export function startPayment(
  payment: CheckoutPayment,
  total: number,
): CheckoutPayment {
  if (canPay(payment) == false) {
    return payment
  }

  const { orderId } = payment
  const attempt = pickAttempt(payment, total)

  return { status: 'paying', orderId, attempt, total }
}

// A server charges one id once, and refuses another amount under it. So only
// the same amount is sent again under the old id. By now it is certain that
// the last try was not charged.
function pickAttempt(payment: CheckoutPayment, total: number): number {
  const isSentAgain = payment.status == 'not-charged' && payment.total == total

  if (payment.status == 'ready' || isSentAgain) {
    return payment.attempt
  }

  return payment.attempt + 1
}

export function startCheck(payment: CheckoutPayment): CheckoutPayment {
  if (payment.status != 'unsure') {
    return payment
  }

  return { ...payment, status: 'checking' }
}

export function answerPayment(
  payment: CheckoutPayment,
  answer: PaymentAnswer,
): CheckoutPayment {
  // Nobody asked, or it is already known. A late answer changes nothing.
  if (payment.status != 'paying' && payment.status != 'checking') {
    return payment
  }

  return { ...payment, ...answer }
}

// A server that broke answers with something else, such as { error }. That
// says nothing about the money.
export function readPaymentAnswer(answer: unknown): PaymentAnswer {
  if (typeof answer != 'object' || answer == null || !('status' in answer)) {
    return { status: 'unsure' }
  }

  if (answer.status == 'paid') {
    return { status: 'paid' }
  }

  if (answer.status == 'not-charged') {
    return { status: 'not-charged' }
  }

  if (answer.status == 'declined') {
    if ('message' in answer && typeof answer.message == 'string') {
      return { status: 'declined', message: answer.message }
    }

    return { status: 'declined' }
  }

  return { status: 'unsure' }
}
