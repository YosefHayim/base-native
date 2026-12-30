import type { ReactElement } from 'react'
import { describe, expect, test } from 'vitest'

import { design } from '../design/design'
import { CheckMark } from '../icons/check-mark'
import { Icon } from '../icons/icon'
import { Checkbox, pickCheckboxMark, pickNextChecked } from './checkbox'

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

function readDrawnMark(checked: boolean | 'indeterminate') {
  const [mark] = readDrawnBox(checked).props.children

  return mark
}

function reactsToAFingerOnAPhone() {
  const { hitSlop } = readDrawnBox(false).props

  expect(design.switchThumb + hitSlop * 2).toBeGreaterThanOrEqual(44)
}

describe('Checkbox on a phone', function describeCheckboxOnAPhone() {
  test('reacts to a finger on 44 points', reactsToAFingerOnAPhone)
})

function drawsACheckWhenCheckedWithoutChildren() {
  const mark = readDrawnMark(true)

  expect(mark.type).toBe(CheckMark)
}

function drawsADashWhenIndeterminateWithoutChildren() {
  const mark = readDrawnMark('indeterminate')

  expect(mark.type).toBe(Icon)
  expect(mark.props).toMatchObject({ name: 'minus' })
}

function describeCheckboxWithoutChildren() {
  test('draws a check when checked', drawsACheckWhenCheckedWithoutChildren)
  test(
    'draws a dash when indeterminate',
    drawsADashWhenIndeterminateWithoutChildren,
  )
}

describe('Checkbox without children', describeCheckboxWithoutChildren)

function returnsEmptyWhenUnchecked() {
  const mark = pickCheckboxMark(false)

  expect(mark).toBe('empty')
}

function returnsCheckedWhenChecked() {
  const mark = pickCheckboxMark(true)

  expect(mark).toBe('checked')
}

function returnsMixedWhenIndeterminate() {
  const mark = pickCheckboxMark('indeterminate')

  expect(mark).toBe('mixed')
}

function describePickCheckboxMark() {
  test('returns empty when unchecked', returnsEmptyWhenUnchecked)
  test('returns checked when checked', returnsCheckedWhenChecked)
  test('returns mixed when indeterminate', returnsMixedWhenIndeterminate)
}

describe('pickCheckboxMark', describePickCheckboxMark)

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
