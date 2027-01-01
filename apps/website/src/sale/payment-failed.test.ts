import { afterEach, expect, test, vi } from 'vitest'

import {
  forgetFailedPayment,
  leaveForPricing,
  readHasPaymentFailed,
} from './payment-failed'

afterEach(function restoreBrowser() {
  vi.unstubAllGlobals()
})

test('a payment that goes through takes back the news that one failed', function forgetsFailure() {
  const kept = new Map<string, string>()
  vi.stubGlobal('window', { location: { replace: vi.fn() } })
  vi.stubGlobal('sessionStorage', {
    getItem: function read(key: string) {
      return kept.get(key) ?? null
    },
    setItem: function write(key: string, text: string) {
      kept.set(key, text)
    },
    removeItem: function remove(key: string) {
      kept.delete(key)
    },
  })
  leaveForPricing({ hasFailed: true })
  expect(readHasPaymentFailed()).toBe(true)

  forgetFailedPayment()

  expect(readHasPaymentFailed()).toBe(false)
})
