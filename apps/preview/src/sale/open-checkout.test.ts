import { afterEach, expect, test, vi } from 'vitest'

import {
  type CheckoutMoment,
  type CheckoutWindow,
  MOST_OPENING_MILLISECONDS,
  openCheckout,
} from './open-checkout'

afterEach(function useRealClock() {
  vi.useRealTimers()
})

function recordOpening(loadWindow: () => Promise<CheckoutWindow>) {
  const moments: CheckoutMoment[] = []
  const removeWindow = vi.fn()

  const opening = openCheckout({
    isOnline: true,
    loadWindow,
    removeWindow,
    showMoment(moment) {
      moments.push(moment)
    },
  })

  return { moments, removeWindow, opening }
}

test('a visitor who closes the checkout without paying is told so', async function notesClosing() {
  let close = function notYet() {}

  const { moments, opening } = recordOpening(async function load() {
    return {
      addEventListener(_name, listener) {
        close = listener
      },
    }
  })

  await opening
  close()

  expect(moments).toEqual(['opening', 'open', 'closed'])
})

test('a checkout that fails to load is taken away and reported', async function reportsFailure() {
  const { moments, removeWindow, opening } = recordOpening(
    async function load() {
      throw new Error('blocked')
    },
  )

  await opening

  expect(moments).toEqual(['opening', 'failed'])
  expect(removeWindow).toHaveBeenCalled()
})

test('a checkout that never answers is given up on', async function givesUp() {
  vi.useFakeTimers()

  const { moments, opening } = recordOpening(function load() {
    return new Promise<CheckoutWindow>(function never() {})
  })

  await vi.advanceTimersByTimeAsync(MOST_OPENING_MILLISECONDS)
  await opening

  expect(moments).toEqual(['opening', 'failed'])
})

test('without a connection nothing is loaded', async function staysOffline() {
  const moments: CheckoutMoment[] = []
  const loadWindow = vi.fn()

  await openCheckout({
    isOnline: false,
    loadWindow,
    removeWindow: vi.fn(),
    showMoment(moment) {
      moments.push(moment)
    },
  })

  expect(moments).toEqual(['offline'])
  expect(loadWindow).not.toHaveBeenCalled()
})

test('a checkout that arrives after we gave up is taken away again', async function removesLateWindow() {
  vi.useFakeTimers()

  let arrive = function notYet() {}

  const { moments, removeWindow, opening } = recordOpening(function load() {
    return new Promise<CheckoutWindow>(function waitForIt(resolve) {
      arrive = function arriveNow() {
        resolve({ addEventListener() {} })
      }
    })
  })

  await vi.advanceTimersByTimeAsync(MOST_OPENING_MILLISECONDS)
  await opening
  arrive()
  await vi.advanceTimersByTimeAsync(0)

  expect(removeWindow).toHaveBeenCalledTimes(2)
  expect(moments).toEqual(['opening', 'failed'])
})
