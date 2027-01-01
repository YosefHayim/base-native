import { describe, expect, test } from 'vitest'

import { isMomentToAsk, wasAskedLately } from './support-rules'

const NOW = Date.UTC(2026, 11, 29)
const ONE_DAY = 24 * 60 * 60 * 1000

const goodMoment = {
  copiedCount: 3,
  isConsentOpen: false,
  isPageBusy: false,
  windowHeight: 390,
}

describe('when somebody may be asked for support', () => {
  test('after the third copied component', () => {
    expect(isMomentToAsk(goodMoment)).toBe(true)
  })

  test('not after two copied components', () => {
    expect(isMomentToAsk({ ...goodMoment, copiedCount: 2 })).toBe(false)
  })

  test('not while the question about cookies is open', () => {
    expect(isMomentToAsk({ ...goodMoment, isConsentOpen: true })).toBe(false)
  })

  test('not while a menu, a dialog or a field is in use', () => {
    expect(isMomentToAsk({ ...goodMoment, isPageBusy: true })).toBe(false)
  })

  test('not in a window that is too low to show all of it', () => {
    expect(isMomentToAsk({ ...goodMoment, windowHeight: 300 })).toBe(false)
  })
})

describe('90 days of rest', () => {
  test('nobody was asked before the first time', () => {
    expect(wasAskedLately(null, NOW)).toBe(false)
  })

  test('nobody is asked again on day 89', () => {
    expect(wasAskedLately(NOW - 89 * ONE_DAY, NOW)).toBe(true)
  })

  test('after 90 days somebody can be asked again', () => {
    expect(wasAskedLately(NOW - 90 * ONE_DAY, NOW)).toBe(false)
  })
})
