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

function opensThePhoneOnTheFirstDigit() {
  const shown = fillMask('phone', '4')

  expect(shown).toBe('(4')
}

function closesThePhoneAreaCode() {
  const shown = fillMask('phone', '415')

  expect(shown).toBe('(415)')
}

function addsThePhoneHyphen() {
  const shown = fillMask('phone', '415555')

  expect(shown).toBe('(415) 555-')
}

function addsTheDateSlashAfterTheMonth() {
  const shown = fillMask('date', '12')

  expect(shown).toBe('12/')
}

function addsTheDateSlashAfterTheDay() {
  const shown = fillMask('date', '1225')

  expect(shown).toBe('12/25/')
}

function keepsACardGroupTight() {
  const shown = fillMask('card', '4242')

  expect(shown).toBe('4242')
}

function addsACardSpaceWithTheNextDigit() {
  const shown = fillMask('card', '42424')

  expect(shown).toBe('4242 4')
}

function dropsLettersAndExtraDigits() {
  const shown = fillMask('phone', '415abc5550132999')

  expect(shown).toBe('(415) 555-0132')
}

function staysEmptyWithoutDigits() {
  const shown = fillMask('date', 'abc')

  expect(shown).toBe('')
}

function keepsACardThatAlreadyHasSpaces() {
  const shown = fillMask('card', '4242 4242 4242 4242')

  expect(shown).toBe('4242 4242 4242 4242')
}

function describeFillMask() {
  test('places phone marks around ten digits', returnsAPhoneMask)
  test('places date slashes around eight digits', returnsADateMask)
  test('groups a card into fours', returnsACardMask)
  test('opens the phone on the first digit', opensThePhoneOnTheFirstDigit)
  test('closes the phone area code after three digits', closesThePhoneAreaCode)
  test('adds the phone hyphen after six digits', addsThePhoneHyphen)
  test('adds the date slash after the month', addsTheDateSlashAfterTheMonth)
  test('adds the date slash after the day', addsTheDateSlashAfterTheDay)
  test('does not leave a trailing space on a card group', keepsACardGroupTight)
  test('adds a card space with the next digit', addsACardSpaceWithTheNextDigit)
  test(
    'drops letters and digits past the phone length',
    dropsLettersAndExtraDigits,
  )
  test('stays empty when nothing is a digit', staysEmptyWithoutDigits)
  test('keeps a card that already has spaces', keepsACardThatAlreadyHasSpaces)
}

describe('fillMask', describeFillMask)
