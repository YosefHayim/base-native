import { expect, test, vi } from 'vitest'

import { isCheckoutId } from './checkout-id'
import {
  askCheckout,
  type CheckoutAnswer,
  followPayment,
  type WaitingState,
} from './follow-payment'

const CONFIRMING: CheckoutAnswer = { status: 'confirming' }
const NONE: CheckoutAnswer = { status: 'none', hasFailed: false }
const PAID: CheckoutAnswer = { status: 'paid', firstName: 'Dana' }
const UNREACHABLE: CheckoutAnswer = { status: 'unreachable' }

// Stops the test run of a page that would go on asking.
const MOST_QUESTIONS = 20

async function followAnswers(...answers: CheckoutAnswer[]) {
  const pauses: number[] = []
  const shown: WaitingState[] = []
  const pageLeft = new Error('the page was closed')
  let asked = 0

  const end = await followPayment({
    ask: async function ask() {
      const answer = answers[asked] ?? answers.at(-1) ?? CONFIRMING
      asked += 1

      if (asked > MOST_QUESTIONS) {
        throw pageLeft
      }

      return answer
    },
    wait: async function wait(milliseconds) {
      pauses.push(milliseconds / 1000)
    },
    show: function show(state) {
      shown.push(state)
    },
  }).catch(function stillWaiting(problem) {
    if (problem == pageLeft) {
      return 'still waiting'
    }

    throw problem
  })

  const waitedSeconds = pauses.reduce(function add(sum, pause) {
    return sum + pause
  }, 0)

  return { end, shown, asked, waitedSeconds }
}

test('a confirmation that arrives late turns waiting into thanks', async function thanksLate() {
  const { end } = await followAnswers(CONFIRMING, CONFIRMING, PAID)

  expect(end).toEqual(PAID)
})

test('a checkout that Polar closed without a payment is left at once', async function leavesAtOnce() {
  const { end, waitedSeconds } = await followAnswers(NONE)

  expect(end).toEqual(NONE)
  expect(waitedSeconds).toBe(0)
})

test('a payment being confirmed is never given up, and after a minute it says so', async function staysConfirming() {
  const { end, shown } = await followAnswers(CONFIRMING)

  expect(end).toBe('still waiting')
  expect(shown.at(0)).toBe('checking')
  expect(shown.at(-1)).toBe('slow')
})

test('an unreachable server is retried until it answers', async function retries() {
  const { end, shown } = await followAnswers(UNREACHABLE, UNREACHABLE, PAID)

  expect(end).toEqual(PAID)
  expect(shown).toEqual(['unreachable', 'unreachable'])
})

test.each<[object, CheckoutAnswer]>([
  [{ status: 'paid', firstName: 'Dana' }, PAID],
  [{ status: 'paid' }, { status: 'paid', firstName: '' }],
  [{ status: 'none' }, NONE],
  [
    { status: 'none', hasFailed: true },
    { status: 'none', hasFailed: true },
  ],
  [{ status: 'confirming' }, CONFIRMING],
])(
  'the server saying %o is understood',
  async function hearsServer(said, heard) {
    vi.stubGlobal('fetch', async function answer() {
      return Response.json(said)
    })

    const answer = await askCheckout('a-checkout', new AbortController().signal)

    expect(answer).toEqual(heard)
    vi.unstubAllGlobals()
  },
)

test('only a uuid is a checkout id', function readsIds() {
  expect(isCheckoutId('3f9c1a52-7b1e-4c9d-9a51-2f6e8d0b4c11')).toBe(true)
  expect(isCheckoutId('')).toBe(false)
  expect(isCheckoutId('order-open')).toBe(false)
  expect(isCheckoutId('3f9c1a52-7b1e-4c9d-9a51-2f6e8d0b4cZZ')).toBe(false)
})
