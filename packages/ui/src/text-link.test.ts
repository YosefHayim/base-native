import { expect, test } from 'vitest'

import { readLinkPlace } from './text-link-address'

test('a page of the app stays in the app', function staysInApp() {
  expect(readLinkPlace('/orders/12')).toBe('in-app')
  expect(readLinkPlace('orders/12')).toBe('in-app')
  expect(readLinkPlace('#prices')).toBe('in-app')
  expect(readLinkPlace('/slots?at=10:30')).toBe('in-app')
})

test('another site, an email and a phone number leave the app', function leavesApp() {
  expect(readLinkPlace('https://example.com/help')).toBe('outside')
  expect(readLinkPlace(' HTTPS://example.com')).toBe('outside')
  expect(readLinkPlace('mailto:hello@example.com')).toBe('outside')
  expect(readLinkPlace('tel:+31201234567')).toBe('outside')
})

test('another site that is written like a page still leaves the app', function seesHiddenHosts() {
  expect(readLinkPlace('//example.com/orders')).toBe('outside')
  expect(readLinkPlace('/\\example.com/orders')).toBe('outside')
})

test('an address that runs code is never opened', function refusesCode() {
  expect(readLinkPlace('javascript:alert(1)')).toBe('refused')
  expect(readLinkPlace('  JavaScript:alert(1)')).toBe('refused')
  expect(readLinkPlace('java\nscript:alert(1)')).toBe('refused')
  expect(readLinkPlace('data:text/html,hello')).toBe('refused')
  expect(readLinkPlace('')).toBe('refused')
})
