import { expect, test, vi } from 'vitest'

import { isCheckoutId } from './checkout-id'
import {
  askCheckout,
  type CheckoutAnswer,
  followPayment,
} from './follow-payment'

function followAnswers(...answers: CheckoutAnswer[]) {
  const pauses: number[] = []
  let asked = 0

  const end = followPayment({
    ask: async function ask() {
      const answer = answers[asked] ?? answers.at(-1) ?? 'waiting'
      asked += 1

      return answer
    },
    wait: async function wait(milliseconds) {
      pauses.push(milliseconds)
    },
  })

  return { end, pauses }
}

test('a confirmation that arrives late turns waiting into thanks', async function thanksLate() {
  const { end, pauses } = followAnswers('waiting', 'waiting', 'paid')

  await expect(end).resolves.toBe('paid')
  expect(pauses).toEqual([1000, 2000])
})

test('after a minute without a confirmation it says so', async function givesUp() {
  const { end, pauses } = followAnswers('waiting')

  await expect(end).resolves.toBe('unconfirmed')
  expect(
    pauses.reduce(function add(sum, pause) {
      return sum + pause
    }, 0),
  ).toBe(60_000)
})

test('a server that never answers is told apart from an unpaid checkout', async function tellsUnreachable() {
  const { end } = followAnswers('unreachable')

  await expect(end).resolves.toBe('unreachable')
})

test.each([
  ['paid', 'paid'],
  ['waiting', 'waiting'],
])(
  'the server saying %s is heard as %s',
  async function hearsServer(status, heard) {
    vi.stubGlobal('fetch', async function answer() {
      return Response.json({ status })
    })

    const answer = await askCheckout('a-checkout', new AbortController().signal)

    expect(answer).toBe(heard)
    vi.unstubAllGlobals()
  },
)

test('only a uuid is a checkout id', function readsIds() {
  expect(isCheckoutId('3f9c1a52-7b1e-4c9d-9a51-2f6e8d0b4c11')).toBe(true)
  expect(isCheckoutId('')).toBe(false)
  expect(isCheckoutId('order-open')).toBe(false)
  expect(isCheckoutId('3f9c1a52-7b1e-4c9d-9a51-2f6e8d0b4cZZ')).toBe(false)
})
