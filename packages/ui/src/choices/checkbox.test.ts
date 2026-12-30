import type { ReactElement } from 'react'
import { describe, expect, test } from 'vitest'

import { design } from '../design/design'
import { Checkbox, pickNextChecked } from './checkbox'

interface DrawnBox {
  // The mark comes first, and then the room for a finger in a browser.
  children: readonly [ReactElement, ReactElement]
  hitSlop: number
}

interface DrawnCheckbox {
  children: ReactElement<DrawnBox>
}

function readDrawnBox(checked: boolean | 'indeterminate') {
  const entrance = Checkbox({ checked }) as ReactElement<DrawnCheckbox>

  return entrance.props.children
}

function reactsToAFingerOnAPhone() {
  const { hitSlop } = readDrawnBox(false).props

  expect(design.switchThumb + hitSlop * 2).toBeGreaterThanOrEqual(44)
}

describe('Checkbox on a phone', function describeCheckboxOnAPhone() {
  test('reacts to a finger on 44 points', reactsToAFingerOnAPhone)
})

function returnsTrueWhenUnchecked() {
  const nextChecked = pickNextChecked(false)

  expect(nextChecked).toBe(true)
}

function returnsFalseWhenChecked() {
  const nextChecked = pickNextChecked(true)

  expect(nextChecked).toBe(false)
}

function returnsTrueWhenIndeterminate() {
  const nextChecked = pickNextChecked('indeterminate')

  expect(nextChecked).toBe(true)
}

function describePickNextChecked() {
  test('returns true when unchecked', returnsTrueWhenUnchecked)
  test('returns false when checked', returnsFalseWhenChecked)
  test('returns true when indeterminate', returnsTrueWhenIndeterminate)
}

describe('pickNextChecked', describePickNextChecked)
