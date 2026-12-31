import type { ReactElement } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { design } from '../../design/design/design'
import { CheckboxBox, pickNextChecked } from './parts'

// The box is called as a plain function, so React's hooks have no renderer.
vi.mock('react', async function useStillHooks(importReact) {
  const react = await importReact<typeof import('react')>()

  return {
    ...react,
    useContext: function readNothing() {
      return {}
    },
    useState: function keepState(starting: unknown) {
      return [starting, function ignoreChange() {}]
    },
  }
})

interface DrawnBox {
  // The mark comes first, and then the room for a finger in a browser.
  children: readonly [ReactElement, ReactElement]
  hitSlop: number
}

interface DrawnCheckbox {
  children: ReactElement<DrawnBox>
}

function readDrawnBox(checked: boolean | 'indeterminate') {
  const entrance = CheckboxBox({
    checked,
    boxStyle: {},
  }) as ReactElement<DrawnCheckbox>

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
