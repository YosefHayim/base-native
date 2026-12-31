import { describe, expect, test } from 'vitest'

import {
  findPaymentToPay,
  listFirstPayments,
  type PlacedPayment,
  type PlanPayment,
  placePayments,
  readPlanSums,
  splitPayments,
} from './pay-in-parts-rules'

const today = new Date(2027, 2, 9)

const paid: PlanPayment = {
  id: 'first',
  amount: 2500,
  dueOn: new Date(2027, 1, 23),
  paidOn: new Date(2027, 1, 23),
}
const second: PlanPayment = {
  id: 'second',
  amount: 2500,
  dueOn: new Date(2027, 2, 23),
}
const third: PlanPayment = {
  id: 'third',
  amount: 2500,
  dueOn: new Date(2027, 3, 6),
}

function readStages(payments: readonly PlanPayment[], day: Date | null) {
  return placePayments(payments, day).map(function readStage({ stage }) {
    return stage
  })
}

function listAmounts(payments: readonly PlanPayment[]): number[] {
  return payments.map(function readAmount({ amount }) {
    return amount
  })
}

function listDays(payments: readonly PlanPayment[]): string[] {
  return payments.map(function writeDay({ dueOn }) {
    return `${dueOn.getFullYear()}-${dueOn.getMonth() + 1}-${dueOn.getDate()}`
  })
}

function listIds(payments: readonly PlacedPayment[]): string[] {
  return payments.map(function readId({ payment }) {
    return payment.id
  })
}

describe('an amount in parts', function describeSplit() {
  test.each([
    [10000, 4, [2500, 2500, 2500, 2500]],
    // $100 in three is $33.34, $33.33 and $33.33.
    [10000, 3, [3334, 3333, 3333]],
    [10001, 4, [2501, 2500, 2500, 2500]],
    // 1,000 yen. There are no smaller coins to share.
    [1000, 3, [334, 333, 333]],
    // Nobody pays zero.
    [3, 4, [1, 1, 1]],
    [0, 4, []],
    [-500, 4, []],
    [10000, 0, []],
  ])('%i cents in %i', function splits(total, count, amounts) {
    const payments = splitPayments({
      total,
      count,
      firstDay: today,
      pace: 'month',
    })

    expect(listAmounts(payments)).toEqual(amounts)
  })

  test('adds up to the total for every amount', function addsUp() {
    for (let total = 1; total <= 2000; total += 7) {
      for (const count of [2, 3, 4, 6, 12, 36]) {
        const payments = splitPayments({
          total,
          count,
          firstDay: today,
          pace: 'week',
        })

        expect(readPlanSums(payments).total).toBe(total)
      }
    }
  })

  test('every two weeks keeps the weekday when the clock changes', function keepsWeekday() {
    const payments = splitPayments({
      total: 10000,
      count: 4,
      firstDay: today,
      pace: 'two-weeks',
    })

    expect(listDays(payments)).toEqual([
      '2027-3-9',
      '2027-3-23',
      '2027-4-6',
      '2027-4-20',
    ])
  })

  test('the last of January is followed by the last of February, then March 31', function keepsDate() {
    const payments = splitPayments({
      total: 10000,
      count: 4,
      firstDay: new Date(2027, 0, 31),
      pace: 'month',
    })

    expect(listDays(payments)).toEqual([
      '2027-1-31',
      '2027-2-28',
      '2027-3-31',
      '2027-4-30',
    ])
  })
})

describe('what is left', function describeSums() {
  test('is everything that isn’t paid', function countsOpen() {
    expect(readPlanSums([paid, second, third])).toEqual({
      total: 7500,
      paid: 2500,
      left: 5000,
      fees: 0,
      refunded: 0,
    })
  })

  test('counts a fee once, inside its amount', function countsFees() {
    const withFee: PlanPayment = { ...second, amount: 3000, fee: 500 }

    expect(readPlanSums([paid, withFee, third])).toEqual({
      total: 8000,
      paid: 2500,
      left: 5500,
      fees: 500,
      refunded: 0,
    })
  })

  test('money that came back is not paid and not owed', function countsRefund() {
    const refunded: PlanPayment = { ...paid, fee: 100, status: 'refunded' }

    expect(readPlanSums([refunded, second, third])).toEqual({
      total: 5000,
      paid: 0,
      left: 5000,
      fees: 0,
      refunded: 2500,
    })
  })

  test('still holds a payment that is on its way or failed', function countsUnsure() {
    const processing: PlanPayment = { ...second, status: 'processing' }
    const failed: PlanPayment = { ...third, status: 'failed' }

    expect(readPlanSums([paid, processing, failed]).left).toBe(5000)
  })
})

describe('the state of a payment', function describeStages() {
  test('the first open one is next, and the others come later', function findsNext() {
    expect(readStages([paid, second, third], today)).toEqual([
      { kind: 'paid', paidOn: paid.paidOn, isEarly: false },
      { kind: 'next', days: 14 },
      { kind: 'later' },
    ])
  })

  test('the order of the days counts, not the order of the list', function sorts() {
    const placed = placePayments([third, paid, second], today)

    expect(listIds(placed)).toEqual(['first', 'second', 'third'])
  })

  test('its whole day is in time, and the day after it is late', function becomesLate() {
    const evening = new Date(2027, 2, 23, 23, 59)
    const dayAfter = new Date(2027, 2, 24, 0, 1)

    expect(readStages([second], evening)).toEqual([{ kind: 'next', days: 0 }])
    expect(readStages([second], dayAfter)).toEqual([{ kind: 'late', days: 1 }])
  })

  test('after a late one, the next one is still named', function namesBoth() {
    const april = new Date(2027, 3, 1)

    expect(readStages([paid, second, third], april)).toMatchObject([
      { kind: 'paid' },
      { kind: 'late', days: 9 },
      { kind: 'next', days: 5 },
    ])
  })

  test('nothing is late before the day is known', function waitsForDay() {
    expect(readStages([second, third], null)).toEqual([
      { kind: 'next', days: null },
      { kind: 'later' },
    ])
  })

  test('paid before its day is early, also when the app only sends the day', function knowsEarly() {
    const early = { ...second, paidOn: today }

    expect(readStages([early], today)).toEqual([
      { kind: 'paid', paidOn: today, isEarly: true },
    ])
  })

  test('refunded wins over the day it was paid', function knowsRefund() {
    const refunded: PlanPayment = { ...paid, status: 'refunded' }

    expect(readStages([refunded, second], today)).toEqual([
      { kind: 'refunded' },
      { kind: 'next', days: 14 },
    ])
  })

  test('paid without a day is paid all the same', function acceptsNoDay() {
    expect(readStages([{ ...second, status: 'paid' }], today)).toEqual([
      { kind: 'paid', paidOn: null, isEarly: false },
    ])
  })
})

describe('the one to pay', function describePaymentToPay() {
  function readIdToPay(payments: readonly PlanPayment[], day = today) {
    return findPaymentToPay(placePayments(payments, day))?.id ?? null
  }

  test('is the next one', function picksNext() {
    expect(readIdToPay([paid, second, third])).toBe('second')
  })

  test('is a late or failed one first', function picksTrouble() {
    const april = new Date(2027, 3, 1)
    const failed: PlanPayment = { ...third, status: 'failed' }

    expect(readIdToPay([paid, second, third], april)).toBe('second')
    expect(readIdToPay([paid, second, failed])).toBe('third')
  })

  test('is not the next one while another is on its way, so nobody pays twice', function waits() {
    const processing: PlanPayment = { ...second, status: 'processing' }
    const failed: PlanPayment = { ...third, status: 'failed' }

    expect(readIdToPay([paid, processing, third])).toBeNull()
    expect(readIdToPay([paid, processing, failed])).toBe('third')
  })

  test('is nothing when all are paid', function isDone() {
    expect(readIdToPay([paid])).toBeNull()
    expect(readIdToPay([])).toBeNull()
  })
})

describe('a long plan', function describeLongPlan() {
  const payments = splitPayments({
    total: 240000,
    count: 24,
    firstDay: today,
    pace: 'month',
  })

  function listFirstIds(paidCount: number) {
    const plan = payments.map(function pay(payment, index): PlanPayment {
      if (index < paidCount) {
        return { ...payment, status: 'paid' }
      }

      return payment
    })

    return listIds(listFirstPayments(placePayments(plan, today)))
  }

  test('starts with the last paid one', function startsBeforeNext() {
    expect(listFirstIds(0).at(0)).toBe('payment-1')
    expect(listFirstIds(9).at(0)).toBe('payment-9')
    expect(listFirstIds(9)).toHaveLength(6)
  })

  test('ends with the last payments', function endsWithLast() {
    expect(listFirstIds(23).at(-1)).toBe('payment-24')
    expect(listFirstIds(24).at(-1)).toBe('payment-24')
    expect(listFirstIds(24)).toHaveLength(6)
  })

  test('never hides a single payment behind a button', function showsSeven() {
    const seven = placePayments(payments.slice(0, 7), today)

    expect(listFirstPayments(seven)).toHaveLength(7)
  })
})
