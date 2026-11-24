import { describe, expect, test } from 'vitest'

import { isRadioSelected } from './radio-group-logic'

function matchesTheSelectedChoice() {
  const groupValue = 'comfortable'
  const itemValue = 'comfortable'

  const isSelected = isRadioSelected(groupValue, itemValue)

  expect(isSelected).toBe(true)
}

function missesTheSelectedChoice() {
  const groupValue = 'comfortable'
  const itemValue = 'compact'

  const isSelected = isRadioSelected(groupValue, itemValue)

  expect(isSelected).toBe(false)
}

function missesWhenNothingIsSelected() {
  const groupValue = null
  const itemValue = 'comfortable'

  const isSelected = isRadioSelected(groupValue, itemValue)

  expect(isSelected).toBe(false)
}

function describeIsRadioSelected() {
  test(
    'returns true when the choice matches the selected choice',
    matchesTheSelectedChoice,
  )
  test(
    'returns false when the choice does not match',
    missesTheSelectedChoice,
  )
  test(
    'returns false when nothing is selected',
    missesWhenNothingIsSelected,
  )
}

describe('isRadioSelected', describeIsRadioSelected)
