import {
  DAYS_IN_WEEK,
  MILLISECONDS_IN_DAY,
} from '../../dates-and-times/time-units'

export type PaymentStatus =
  'open' | 'processing' | 'failed' | 'paid' | 'refunded'

export interface PlanPayment {
  id: string
  // Whole cents: 1250 is $12.50. In yen it is whole yen.
  amount: number
  // The part of the amount that is a fee, such as one for paying late.
  fee?: number
  dueOn: Date
  // Open without it. A payment with a day in paidOn is paid, until it is refunded.
  status?: PaymentStatus
  paidOn?: Date
  // One line below it, such as "Your bank said no".
  note?: string
}

export type PaymentPace = 'week' | 'two-weeks' | 'month'

export interface PaymentSplit {
  // What all payments cost together, in cents.
  total: number
  count: number
  // The day of the first payment. The others follow it.
  firstDay: Date
  pace: PaymentPace
}

export interface PlanSums {
  total: number
  paid: number
  left: number
  // Already inside the total.
  fees: number
  // Money that came back is in no other sum.
  refunded: number
}

export type PaymentStage =
  | { kind: 'paid'; paidOn: Date | null; isEarly: boolean }
  | { kind: 'processing' | 'failed' | 'refunded' | 'later' }
  | { kind: 'late'; days: number }
  // Zero days is today. Null while the day of the device isn't known.
  | { kind: 'next'; days: number | null }

export interface PlacedPayment {
  payment: PlanPayment
  // Its place in the plan, from 1.
  place: number
  stage: PaymentStage
}

// Every payment gets the same whole cents, and the cents that are left go one
// each to the first ones. So the parts are never a cent more or less than the total.
export function splitPayments({
  total,
  count,
  firstDay,
  pace,
}: PaymentSplit): PlanPayment[] {
  const wholeTotal = Math.max(0, Math.round(total))
  const wantedCount = Math.max(0, Math.floor(count))
  // Three cents make three payments at most.
  const paymentCount = Math.min(wantedCount, wholeTotal)
  const sameAmount = Math.floor(wholeTotal / paymentCount)
  const leftCents = wholeTotal % paymentCount

  return Array.from({ length: paymentCount }, function writePayment(_, index) {
    const hasLeftCent = index < leftCents

    return {
      id: `payment-${index + 1}`,
      amount: sameAmount + Number(hasLeftCent),
      dueOn: readDueDay({ firstDay, pace, index }),
    }
  })
}

interface DueDay extends Pick<PaymentSplit, 'firstDay' | 'pace'> {
  index: number
}

function readDueDay({ firstDay, pace, index }: DueDay): Date {
  const year = firstDay.getFullYear()
  const month = firstDay.getMonth()
  const date = firstDay.getDate()

  switch (pace) {
    case 'week':
      return new Date(year, month, date + index * DAYS_IN_WEEK)

    case 'two-weeks':
      return new Date(year, month, date + index * DAYS_IN_WEEK * 2)

    case 'month': {
      // January 31 is followed by the last day of February, then by March 31.
      const lastOfMonth = new Date(year, month + index + 1, 0)
      const dueDate = Math.min(date, lastOfMonth.getDate())

      return new Date(year, month + index, dueDate)
    }
  }
}

export function readPaymentStatus({
  status,
  paidOn,
}: PlanPayment): PaymentStatus {
  if (paidOn != null && status != 'refunded') {
    return 'paid'
  }

  return status ?? 'open'
}

// Counts whole cents, as they are shown, so the sums fit the amounts above them.
export function readPlanSums(payments: readonly PlanPayment[]): PlanSums {
  let paid = 0
  let left = 0
  let fees = 0
  let refunded = 0

  for (const payment of payments) {
    const cents = Math.round(payment.amount)
    const status = readPaymentStatus(payment)

    if (status == 'refunded') {
      refunded += cents
      continue
    }

    fees += Math.round(payment.fee ?? 0)

    if (status == 'paid') {
      paid += cents
    } else {
      left += cents
    }
  }

  return { total: paid + left, paid, left, fees, refunded }
}

// In the order of their days, whatever order the app sent.
export function placePayments(
  payments: readonly PlanPayment[],
  today: Date | null,
): PlacedPayment[] {
  const sortedPayments = [...payments].sort(
    function isDueBefore(payment, otherPayment) {
      return payment.dueOn.getTime() - otherPayment.dueOn.getTime()
    },
  )

  const nextPayment = sortedPayments.find(function isNext(payment) {
    return isOpen(payment) && isLate(payment, today) == false
  })

  return sortedPayments.map(function placePayment(payment, index) {
    return {
      payment,
      place: index + 1,
      stage: readStage({ payment, today, isNext: payment == nextPayment }),
    }
  })
}

interface PaymentMoment {
  payment: PlanPayment
  today: Date | null
  isNext: boolean
}

function readStage({ payment, today, isNext }: PaymentMoment): PaymentStage {
  const { dueOn, paidOn = null } = payment
  const status = readPaymentStatus(payment)

  if (status == 'paid') {
    const isEarly = paidOn != null && countDays(paidOn, dueOn) > 0

    return { kind: 'paid', paidOn, isEarly }
  }

  if (status != 'open') {
    return { kind: status }
  }

  if (today != null && isLate(payment, today)) {
    return { kind: 'late', days: countDays(dueOn, today) }
  }

  if (isNext && today == null) {
    return { kind: 'next', days: null }
  }

  if (today != null && (isNext || countDays(today, dueOn) == 0)) {
    return { kind: 'next', days: countDays(today, dueOn) }
  }

  return { kind: 'later' }
}

// One button at a time: first what went wrong, then the next one. The next one
// waits while a payment is on its way, so nobody pays twice.
export function findPaymentToPay(
  placedPayments: readonly PlacedPayment[],
): PlanPayment | null {
  const troubled = placedPayments.find(function needsHelp({ stage }) {
    return stage.kind == 'late' || stage.kind == 'failed'
  })

  if (troubled != null) {
    return troubled.payment
  }

  const isOneOnItsWay = placedPayments.some(function isOnItsWay({ stage }) {
    return stage.kind == 'processing'
  })

  if (isOneOnItsWay) {
    return null
  }

  const next = placedPayments.find(function isNext({ stage }) {
    return stage.kind == 'next'
  })

  return next?.payment ?? null
}

// A long plan starts with the last one that is paid, so what comes next is on
// top. One hidden payment is shown too: the button would take the same room.
export function listFirstPayments(
  placedPayments: readonly PlacedPayment[],
): readonly PlacedPayment[] {
  if (placedPayments.length <= MOST_FIRST_PAYMENTS + 1) {
    return placedPayments
  }

  const firstUnpaid = placedPayments.findIndex(function isUnpaid(payment) {
    return isSettled(payment) == false
  })

  if (firstUnpaid == -1) {
    return placedPayments.slice(-MOST_FIRST_PAYMENTS)
  }

  const lastStart = placedPayments.length - MOST_FIRST_PAYMENTS
  const start = Math.min(Math.max(0, firstUnpaid - 1), lastStart)

  return placedPayments.slice(start, start + MOST_FIRST_PAYMENTS)
}

// Paid, or paid and given back: nothing is owed for it.
export function isSettled({ stage }: PlacedPayment): boolean {
  return stage.kind == 'paid' || stage.kind == 'refunded'
}

function isOpen(payment: PlanPayment): boolean {
  return readPaymentStatus(payment) == 'open'
}

// The whole day of the payment is still in time.
function isLate({ dueOn }: PlanPayment, today: Date | null): boolean {
  return today != null && countDays(dueOn, today) > 0
}

// Days of the calendar, so a night with 23 or 25 hours is still one day.
function countDays(from: Date, to: Date): number {
  return (readCalendarDay(to) - readCalendarDay(from)) / MILLISECONDS_IN_DAY
}

function readCalendarDay(day: Date): number {
  return Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())
}

const MOST_FIRST_PAYMENTS = 6
