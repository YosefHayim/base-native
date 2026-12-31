import { describe, expect, test } from 'vitest'

import { type KeypadRules, typeOnKeypad } from './number-keypad'

const amountRules: KeypadRules = { kind: 'amount', hasDecimals: true }
const wholeAmountRules: KeypadRules = { kind: 'amount', hasDecimals: false }
const pinRules: KeypadRules = { kind: 'code', hasDecimals: false, maxLength: 4 }

function typeKeys(keys: readonly string[], rules: KeypadRules) {
  let value = ''

  for (const key of keys) {
    value = typeOnKeypad(value, key, rules)
  }

  return value
}

describe('typing an amount', function describeAmount() {
  test('drops a zero in front', function dropsZeroInFront() {
    expect(typeKeys(['0', '0', '5', '0'], amountRules)).toBe('50')
  })

  test('starts with a zero when the decimal sign comes first', function startsWithZero() {
    expect(typeKeys(['.', '5'], amountRules)).toBe('0.5')
  })

  test('takes a comma from the keyboard as the decimal sign', function takesComma() {
    expect(typeKeys(['7', ','], amountRules)).toBe('7.')
  })

  test('takes one decimal sign and two digits after it', function takesTwoDecimals() {
    expect(typeKeys(['1', '.', '2', '.', '3', '4'], amountRules)).toBe('1.23')
  })

  test('takes no decimal sign when only whole amounts are allowed', function staysWhole() {
    expect(typeKeys(['1', '.', '2'], wholeAmountRules)).toBe('12')
  })

  test('still takes cents when the whole part is full', function takesCentsWhenFull() {
    const rules: KeypadRules = { ...amountRules, maxLength: 3 }

    expect(typeKeys(['1', '2', '3', '4', '.', '5'], rules)).toBe('123.5')
  })
})

describe('typing a code', function describeCode() {
  test('keeps the zeros in front', function keepsZeros() {
    expect(typeKeys(['0', '0', '7'], pinRules)).toBe('007')
  })

  test('stops when the code is full', function stopsWhenFull() {
    expect(typeKeys(['1', '2', '3', '4', '5'], pinRules)).toBe('1234')
  })
})

test('deleting takes the last character, and an empty value stays empty', function deletesLast() {
  expect(typeKeys(['1', '.', 'Backspace'], amountRules)).toBe('1')
  expect(typeKeys(['1', 'Backspace', 'Backspace'], amountRules)).toBe('')
})
