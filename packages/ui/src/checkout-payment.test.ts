import { describe, expect, test } from 'vitest'

import {
  answerPayment,
  canPay,
  FIRST_PAYMENT,
  reopenPayment,
  startCheck,
  startPayment,
  writePaymentId,
} from './checkout-payment'

describe('nobody pays twice', function describeOnce() {
  const paying = startPayment(FIRST_PAYMENT)

  test('a second press while paying starts nothing', function ignoresSecondPress() {
    expect(canPay(paying)).toBe(false)
    expect(startPayment(paying)).toBe(paying)
  })

  test('after a lost connection there is no paying until it is known', function waitsForAnswer() {
    const unsure = answerPayment(paying, { status: 'unsure' })
    const checking = startCheck(unsure)

    expect(canPay(unsure)).toBe(false)
    expect(canPay(checking)).toBe(false)
    expect(canPay(answerPayment(checking, { status: 'unsure' }))).toBe(false)
  })

  test('a payment that never arrived is sent again under the same id', function keepsId() {
    const unsure = answerPayment(paying, { status: 'unsure' })
    const free = answerPayment(startCheck(unsure), { status: 'not-charged' })
    const again = startPayment(free)

    expect(again.status).toBe('paying')
    expect(writePaymentId('4821', again)).toBe(writePaymentId('4821', paying))
  })

  test('an app that was closed while paying asks before it pays again', function asksAfterReopening() {
    const reopened = reopenPayment(paying)

    expect(reopened.status).toBe('unsure')
    expect(canPay(reopened)).toBe(false)
    expect(writePaymentId('4821', reopened)).toBe(
      writePaymentId('4821', paying),
    )
  })

  test('a paid order stays paid, whatever comes later', function staysPaid() {
    const paid = answerPayment(paying, { status: 'paid' })
    const late = answerPayment(paid, { status: 'declined', message: 'No' })

    expect(late.status).toBe('paid')
    expect(startPayment(late).status).toBe('paid')
  })
})

test('after the bank said no, the next payment has an id of its own', function startsNewPayment() {
  const paying = startPayment(FIRST_PAYMENT)
  const declined = answerPayment(paying, {
    status: 'declined',
    message: 'Your bank said no',
  })
  const again = startPayment(declined)

  expect(declined.message).toBe('Your bank said no')
  expect(again.status).toBe('paying')
  expect(writePaymentId('4821', again)).not.toBe(writePaymentId('4821', paying))
})
