import { describe, expect, test } from 'vitest'

import { planPayments } from './paywall-dates'

const NEW_YEAR_TRIAL = {
  today: new Date(2026, 11, 27, 18, 30),
  period: 'year',
  trialDays: 7,
  reminderDaysBefore: 2,
} as const

function chargesOnTheDayTheTrialEnds() {
  const { nextPaymentOn } = planPayments(NEW_YEAR_TRIAL)

  expect(nextPaymentOn).toEqual(new Date(2027, 0, 3))
}

function remindsBeforeTheFirstPayment() {
  const { reminderOn } = planPayments(NEW_YEAR_TRIAL)

  expect(reminderOn).toEqual(new Date(2027, 0, 1))
}

function neverPromisesAReminderItCannotSend() {
  const withoutReminder = planPayments({
    ...NEW_YEAR_TRIAL,
    reminderDaysBefore: 0,
  })
  const shortTrial = planPayments({ ...NEW_YEAR_TRIAL, trialDays: 2 })

  expect(withoutReminder.reminderOn).toBeNull()
  expect(shortTrial.reminderOn).toBeNull()
}

function renewsAPlanWithoutATrial() {
  const plan = { ...NEW_YEAR_TRIAL, trialDays: 0 }
  const weekly = planPayments({ ...plan, period: 'week' })
  const monthly = planPayments({ ...plan, period: 'month' })
  const yearly = planPayments(plan)

  expect(weekly.nextPaymentOn).toEqual(new Date(2027, 0, 3))
  expect(monthly.nextPaymentOn).toEqual(new Date(2027, 0, 27))
  expect(yearly.nextPaymentOn).toEqual(new Date(2027, 11, 27))
}

function staysInsideAShortMonth() {
  const { nextPaymentOn } = planPayments({
    today: new Date(2027, 0, 31),
    period: 'month',
    trialDays: 0,
    reminderDaysBefore: 0,
  })

  expect(nextPaymentOn).toEqual(new Date(2027, 1, 28))
}

describe('when a subscriber pays', function describePaymentDays() {
  test('charges on the day the trial ends', chargesOnTheDayTheTrialEnds)
  test('reminds before the first payment', remindsBeforeTheFirstPayment)
  test(
    'never promises a reminder it cannot send',
    neverPromisesAReminderItCannotSend,
  )
  test('renews a plan without a trial', renewsAPlanWithoutATrial)
  test('stays inside a short month', staysInsideAShortMonth)
})
