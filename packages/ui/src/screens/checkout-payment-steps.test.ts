import { describe, expect, test } from 'vitest'

import copy from '../../../../apps/website/src/components/screens/checkout-screen/words.json'
import {
  answerPayment,
  type CheckoutPayment,
  type CheckoutPaymentStatus,
  createFirstPayment,
  readPaymentAnswer,
  reopenPayment,
  startCheck,
  startPayment,
  writePaymentId,
} from './checkout-payment'

const ORDER = '4821'
const TOTAL = 8090

const statuses: CheckoutPaymentStatus[] = [
  'ready',
  'paying',
  'unsure',
  'checking',
  'not-charged',
  'declined',
  'paid',
]

type PaymentEvent = keyof typeof copy.paymentEvents

const events: PaymentEvent[] = [
  'paySame',
  'payOther',
  'ask',
  'paid',
  'declined',
  'notCharged',
  'unclear',
  'reopened',
]

function createPayment(status: CheckoutPaymentStatus): CheckoutPayment {
  if (status == 'ready') {
    return createFirstPayment(ORDER)
  }

  return { status, orderId: ORDER, attempt: 1, total: TOTAL }
}

function happen(payment: CheckoutPayment, event: PaymentEvent) {
  switch (event) {
    case 'paySame':
      return startPayment(payment, TOTAL)

    case 'payOther':
      return startPayment(payment, TOTAL + 1000)

    case 'ask':
      return startCheck(payment)

    case 'paid':
      return answerPayment(payment, { status: 'paid' })

    case 'declined':
      return answerPayment(payment, { status: 'declined' })

    case 'notCharged':
      return answerPayment(payment, { status: 'not-charged' })

    case 'unclear':
      return answerPayment(payment, readPaymentAnswer({ error: 'Broken' }))

    case 'reopened':
      return reopenPayment(payment, ORDER)

    case 'nextOrder':
      return reopenPayment(payment, 'next')
  }
}

// The table in the docs is the rule, so this reads that same table.
function findStep(status: CheckoutPaymentStatus, event: PaymentEvent) {
  return copy.paymentSteps.find(function isThisStep(step) {
    return step.from == status && step.event == event
  })
}

function readIdChange(before: CheckoutPayment, after: CheckoutPayment) {
  if (writePaymentId(before) == writePaymentId(after)) {
    return 'same'
  }

  return 'new'
}

describe('the payment table in the docs', function describeTable() {
  for (const status of statuses) {
    for (const event of events) {
      const step = findStep(status, event)
      const before = createPayment(status)

      if (step == null) {
        test(`${status}: ${event} changes nothing`, function staysPut() {
          expect(happen(before, event)).toEqual(before)
        })
      } else {
        test(`${status}: ${event} leads to ${step.to}`, function leadsOn() {
          const after = happen(before, event)

          expect(after.status).toBe(step.to)
          expect(readIdChange(before, after)).toBe(step.paymentId)
        })
      }
    }

    test(`${status}: another order starts clean`, function startsClean() {
      const after = happen(createPayment(status), 'nextOrder')

      expect(after).toEqual(createFirstPayment('next'))
    })
  }

  test('has no step that nobody tested', function coversTable() {
    const testedSteps = statuses.flatMap(function listSteps(status) {
      return events.filter(function isInTable(event) {
        return findStep(status, event) != null
      })
    })
    const orderSteps = copy.paymentSteps.filter(function isForAny(step) {
      return step.from == 'any' && step.event == 'nextOrder'
    })

    expect(testedSteps.length + orderSteps.length).toBe(
      copy.paymentSteps.length,
    )
  })
})
