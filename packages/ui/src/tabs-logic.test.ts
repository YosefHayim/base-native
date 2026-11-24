import { describe, expect, test } from 'vitest'

import { isTriggerSelected } from './tabs-logic'

const ACCOUNT_TAB = 'account'

function reportsSelectedWhenTheTabsMatch() {
  const isSelected = isTriggerSelected(ACCOUNT_TAB, ACCOUNT_TAB)

  expect(isSelected).toBe(true)
}

function reportsUnselectedWhenTheTabsDiffer() {
  const isSelected = isTriggerSelected(ACCOUNT_TAB, 'password')

  expect(isSelected).toBe(false)
}

function describeIsTriggerSelected() {
  test('returns true when the tabs are equal', reportsSelectedWhenTheTabsMatch)
  test(
    'returns false when the tabs are not equal',
    reportsUnselectedWhenTheTabsDiffer,
  )
}

describe('isTriggerSelected', describeIsTriggerSelected)
