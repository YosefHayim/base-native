import { describe, expect, test } from 'vitest'

import {
  answerPayment,
  canPay,
  createFirstPayment,
  readPaymentAnswer,
  reopenPayment,
  startCheck,
  startPayment,
  writePaymentId,
} from './checkout-payment'

const firstPayment = createFirstPayment('4821')
const paying = startPayment(firstPayment, 8090)

describe('nobody pays twice', function describeOnce() {
  test('a second press while paying starts nothing', function ignoresSecondPress() {
    expect(canPay(paying)).toBe(false)
    expect(startPayment(paying, 8090)).toBe(paying)
  })

  test('after a lost connection there is no paying until it is known', function waitsForAnswer() {
    const unsure = answerPayment(paying, { status: 'unsure' })
    const checking = startCheck(unsure)

    expect(startPayment(unsure, 9000)).toBe(unsure)
    expect(startPayment(checking, 9000)).toBe(checking)
    expect(canPay(answerPayment(checking, { status: 'unsure' }))).toBe(false)
  })

  test('an app that was closed while paying asks before it pays again', function asksAfterReopening() {
    const reopened = reopenPayment(paying, '4821')

    expect(reopened.status).toBe('unsure')
    expect(canPay(reopened)).toBe(false)
    expect(writePaymentId(reopened)).toBe(writePaymentId(paying))
  })

  test('a paid order stays paid, whatever comes later', function staysPaid() {
    const paid = answerPayment(paying, { status: 'paid' })
    const late = answerPayment(paid, { status: 'declined', message: 'No' })

    expect(late.status).toBe('paid')
    expect(startPayment(late, 8090).status).toBe('paid')
  })
})

describe('one id for one order and one amount', function describeIds() {
  const unsure = answerPayment(paying, { status: 'unsure' })
  const neverArrived = answerPayment(startCheck(unsure), {
    status: 'not-charged',
  })

  test('the same amount is sent again under the same id', function keepsId() {
    const again = startPayment(neverArrived, 8090)

    expect(again.status).toBe('paying')
    expect(writePaymentId(again)).toBe(writePaymentId(paying))
  })

  test('another amount gets an id of its own', function takesNewId() {
    const again = startPayment(neverArrived, 9090)

    expect(again.status).toBe('paying')
    expect(writePaymentId(again)).not.toBe(writePaymentId(paying))
    expect(again.total).toBe(9090)
  })

  test('after the bank said no, the next payment gets a new id', function startsNewPayment() {
    const declined = answerPayment(paying, {
      status: 'declined',
      message: 'Your bank said no',
    })
    const again = startPayment(declined, 8090)

    expect(declined.message).toBe('Your bank said no')
    expect(again.status).toBe('paying')
    expect(writePaymentId(again)).not.toBe(writePaymentId(paying))
  })
})

describe('what was charged', function describeCharged() {
  test('is the amount of the payment that went through', function keepsTotal() {
    const reopened = reopenPayment(paying, '4821')
    const paid = answerPayment(startCheck(reopened), { status: 'paid' })

    expect(paid.total).toBe(8090)
  })
})

describe('another order', function describeNextOrder() {
  test('starts clean, whatever happened to the one before', function startsClean() {
    const paid = answerPayment(paying, { status: 'paid' })

    expect(reopenPayment(paid, '4822')).toEqual(createFirstPayment('4822'))
    expect(reopenPayment(undefined, '4822')).toEqual(createFirstPayment('4822'))
  })
})

describe('an answer that is not clear', function describeUnclear() {
  const unclearAnswers = [
    undefined,
    null,
    'paid',
    {},
    { error: 'Internal Server Error' },
    { status: 500 },
    { status: 'pending' },
  ]

  test('never says that it was paid, and never that it was not', function staysUnsure() {
    for (const unclearAnswer of unclearAnswers) {
      expect(readPaymentAnswer(unclearAnswer)).toEqual({ status: 'unsure' })
    }
  })

  test('a clear one is taken as it is', function takesClearAnswer() {
    expect(readPaymentAnswer({ status: 'paid' })).toEqual({ status: 'paid' })
    expect(readPaymentAnswer({ status: 'not-charged' })).toEqual({
      status: 'not-charged',
    })
    expect(readPaymentAnswer({ status: 'declined', message: 'No' })).toEqual({
      status: 'declined',
      message: 'No',
    })
  })
})
