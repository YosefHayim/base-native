import {
  type PaymentSplit,
  type PlanPayment,
  splitPayments,
} from 'touchmade/pay-in-parts'

import copy from '@/copy/pay-in-parts.json'

export const firstDay = new Date(2027, 2, 9)
export const planDay = new Date(2027, 2, 12)
export const dayAfterSecond = new Date(2027, 2, 26)

const sofaSplit: PaymentSplit = {
  total: 48000,
  count: 4,
  firstDay,
  pace: 'two-weeks',
}

// The first payment is made on the day of the purchase.
export function startPlan(split: PaymentSplit): PlanPayment[] {
  return splitPayments(split).map(function payFirst(payment, index) {
    if (index == 0) {
      return { ...payment, paidOn: payment.dueOn }
    }

    return payment
  })
}

function changeSecond(change: Partial<PlanPayment>): PlanPayment[] {
  return onePaid.map(function changeOne(payment, index) {
    if (index == 1) {
      return { ...payment, ...change }
    }

    return payment
  })
}

export const onePaid = startPlan(sofaSplit)
export const secondFailed = changeSecond({ status: 'failed', note: copy.note })
export const secondOnItsWay = changeSecond({ status: 'processing' })
export const secondPaidEarly = changeSecond({ paidOn: planDay })
export const secondWithFee = changeSecond({ amount: 12500, fee: 500 })
export const firstRefunded = onePaid.map(
  function giveBack(payment, index): PlanPayment {
    if (index == 0) {
      return { ...payment, status: 'refunded' }
    }

    return payment
  },
)
export const allPaid = onePaid.map(function payOne(payment): PlanPayment {
  return { ...payment, status: 'paid' }
})

export const threeParts = startPlan({
  total: 10000,
  count: 3,
  firstDay: new Date(2027, 0, 31),
  pace: 'month',
})
export const yenParts = startPlan({ ...sofaSplit, total: 10000, count: 3 })
export const twoYears = startPlan({
  total: 259900,
  count: 24,
  firstDay,
  pace: 'month',
})
export const largeParts = startPlan({
  ...sofaSplit,
  total: 987654321000,
}).map(function addLongNote(payment, index): PlanPayment {
  if (index == 1) {
    return { ...payment, note: copy.longNote }
  }

  return payment
})
