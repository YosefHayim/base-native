import { describe, expect, test } from 'vitest'

import { isCancelKey } from './search-bar'

function cancelsWithEscape() {
  expect(isCancelKey({ key: 'Escape' })).toBe(true)
  expect(isCancelKey({ key: 'a' })).toBe(false)
}

function keepsTheWordThatIsStillBeingComposed() {
  expect(isCancelKey({ key: 'Escape', isComposing: true })).toBe(false)
  expect(isCancelKey({ key: 'Escape', keyCode: 229 })).toBe(false)
}

describe('cancelling a search', function describeCancelling() {
  test('Escape cancels the search', cancelsWithEscape)
  test(
    'Escape that only closes the suggested words keeps the search',
    keepsTheWordThatIsStillBeingComposed,
  )
})
