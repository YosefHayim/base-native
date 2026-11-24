import { describe, expect, test } from 'vitest'

import { pickSpinnerBox } from './spinner'

function returnsTheSmallBox() {
  const size = 'sm' as const

  const spinnerBox = pickSpinnerBox(size)

  expect(spinnerBox.width).toBe(12)
}

function returnsTheDefaultBox() {
  const size = 'default' as const

  const spinnerBox = pickSpinnerBox(size)

  expect(spinnerBox.width).toBe(16)
}

function returnsTheLargeBox() {
  const size = 'lg' as const

  const spinnerBox = pickSpinnerBox(size)

  expect(spinnerBox.width).toBe(24)
}

function returnsTheExtraLargeBox() {
  const size = 'xl' as const

  const spinnerBox = pickSpinnerBox(size)

  expect(spinnerBox.width).toBe(32)
}

function describePickSpinnerBox() {
  test('returns a 12 pixel box for the small size', returnsTheSmallBox)
  test('returns a 16 pixel box for the default size', returnsTheDefaultBox)
  test('returns a 24 pixel box for the large size', returnsTheLargeBox)
  test(
    'returns a 32 pixel box for the extra large size',
    returnsTheExtraLargeBox,
  )
}

describe('pickSpinnerBox', describePickSpinnerBox)
