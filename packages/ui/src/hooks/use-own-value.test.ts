import { describe, expect, test } from 'vitest'

import { readPassedOrOwn } from './use-own-value'

function showsTheValueOfTheApp() {
  expect(readPassedOrOwn('from the app', 'own')).toBe('from the app')
}

function showsTheOwnValueWithoutOne() {
  expect(readPassedOrOwn(undefined, 'own')).toBe('own')
}

function takesNullAsAnAnswer() {
  expect(readPassedOrOwn<string | null>(null, 'own')).toBe(null)
}

function takesEmptyValuesAsAnswers() {
  expect(readPassedOrOwn(false, true)).toBe(false)
  expect(readPassedOrOwn(0, 5)).toBe(0)
  expect(readPassedOrOwn('', 'own')).toBe('')
}

describe('who keeps the value', function describeWhoKeepsTheValue() {
  test('the value that the app passes always wins', showsTheValueOfTheApp)
  test('without one, the control shows its own', showsTheOwnValueWithoutOne)
  test('null from the app means that nothing is chosen', takesNullAsAnAnswer)
  test('false, 0 and no text are values too', takesEmptyValuesAsAnswers)
})
