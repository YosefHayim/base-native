import { describe, expect, test } from 'vitest'

import { pickFloatingButtonSpan } from './floating-button'

function returnsTheFullSpan() {
  const span = pickFloatingButtonSpan(null)

  expect(span).toBe('full')
}

function returnsTheFullSpanWhenTheLabelIsBlank() {
  const span = pickFloatingButtonSpan('')

  expect(span).toBe('full')
}

function returnsTheFullSpanWhenTheLabelIsSpaces() {
  const span = pickFloatingButtonSpan('   ')

  expect(span).toBe('full')
}

function returnsTheBesideSpan() {
  const span = pickFloatingButtonSpan('Dismiss')

  expect(span).toBe('beside')
}

function describePickFloatingButtonSpan() {
  test('returns full when the second label is missing', returnsTheFullSpan)
  test(
    'returns full when the second label is blank',
    returnsTheFullSpanWhenTheLabelIsBlank,
  )
  test(
    'returns full when the second label is only spaces',
    returnsTheFullSpanWhenTheLabelIsSpaces,
  )
  test('returns beside when the second label is set', returnsTheBesideSpan)
}

describe('pickFloatingButtonSpan', describePickFloatingButtonSpan)
