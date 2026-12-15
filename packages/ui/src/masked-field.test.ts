import { describe, expect, test } from 'vitest'

import { fillMask } from './masked-field'

function returnsAPhoneMask() {
  const shown = fillMask('phone', '4155550132')

  expect(shown).toBe('(415) 555-0132')
}

function returnsADateMask() {
  const shown = fillMask('date', '12252026')

  expect(shown).toBe('12/25/2026')
}

function returnsACardMask() {
  const shown = fillMask('card', '4242424242424242')

  expect(shown).toBe('4242 4242 4242 4242')
}

function keepsTheRestOfThePhoneOpen() {
  const shown = fillMask('phone', '4')

  expect(shown).toBe('(4__) ___-____')
}

function keepsThePhoneLineOpen() {
  const shown = fillMask('phone', '415')

  expect(shown).toBe('(415) ___-____')
}

function keepsTheLastPhoneDigitsOpen() {
  const shown = fillMask('phone', '415555')

  expect(shown).toBe('(415) 555-____')
}

function keepsTheDateOpenAfterTheMonth() {
  const shown = fillMask('date', '12')

  expect(shown).toBe('12/__/____')
}

function keepsTheYearOpen() {
  const shown = fillMask('date', '1225')

  expect(shown).toBe('12/25/____')
}

function keepsTheRestOfTheCardOpen() {
  const shown = fillMask('card', '4242')

  expect(shown).toBe('4242 ____ ____ ____')
}

function fillsTheNextCardSlot() {
  const shown = fillMask('card', '42424')

  expect(shown).toBe('4242 4___ ____ ____')
}

function dropsLettersAndExtraDigits() {
  const shown = fillMask('phone', '415abc5550132999')

  expect(shown).toBe('(415) 555-0132')
}

function showsEveryDateSlotWhenNothingIsADigit() {
  const shown = fillMask('date', 'abc')

  expect(shown).toBe('__/__/____')
}

function keepsACardThatAlreadyHasSpaces() {
  const shown = fillMask('card', '4242 4242 4242 4242')

  expect(shown).toBe('4242 4242 4242 4242')
}

function describeFillMask() {
  test('places phone marks around ten digits', returnsAPhoneMask)
  test('places date slashes around eight digits', returnsADateMask)
  test('groups a card into fours', returnsACardMask)
  test('keeps the rest of the phone open', keepsTheRestOfThePhoneOpen)
  test('keeps the phone line open after the area code', keepsThePhoneLineOpen)
  test('keeps the last four phone digits open', keepsTheLastPhoneDigitsOpen)
  test('keeps the date open after the month', keepsTheDateOpenAfterTheMonth)
  test('keeps the year open', keepsTheYearOpen)
  test('keeps the rest of the card open', keepsTheRestOfTheCardOpen)
  test('fills the next card slot', fillsTheNextCardSlot)
  test(
    'drops letters and digits past the phone length',
    dropsLettersAndExtraDigits,
  )
  test(
    'shows every date slot when nothing is a digit',
    showsEveryDateSlotWhenNothingIsADigit,
  )
  test('keeps a card that already has spaces', keepsACardThatAlreadyHasSpaces)
}

describe('fillMask', describeFillMask)
