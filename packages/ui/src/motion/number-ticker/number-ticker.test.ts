import { describe, expect, test } from 'vitest'

import { findNextTurn } from '../digit-reel'
import { splitIntoPieces, writeWithCommas } from './number-ticker'

describe('the digits of a number ticker', function describeDigits() {
  test('roll on from 9 to 0 when the number grows', function rollsOn() {
    expect(findNextTurn({ from: 9, digit: 0, isRising: true })).toBe(10)
  })

  test('roll back from 0 to 9 when the number falls', function rollsBack() {
    expect(findNextTurn({ from: 0, digit: 9, isRising: false })).toBe(-1)
  })

  test('stay where they are when the digit is the same', function stays() {
    expect(findNextTurn({ from: 24, digit: 4, isRising: true })).toBe(24)
    expect(findNextTurn({ from: 24, digit: 4, isRising: false })).toBe(24)
  })

  test('go on from the place of the last roll', function goesOn() {
    expect(findNextTurn({ from: 17, digit: 2, isRising: true })).toBe(22)
    expect(findNextTurn({ from: -3, digit: 5, isRising: false })).toBe(-5)
  })

  test('keep their place when the number gets longer', function keepsPlace() {
    const onesBefore = splitIntoPieces('998').at(-1)
    const onesAfter = splitIntoPieces('1,004').at(-1)

    expect(onesBefore?.place).toBe(onesAfter?.place)
  })

  test('are the only part that rolls', function rollsOnlyDigits() {
    const rollingText = splitIntoPieces('-$1,204.50')
      .filter(function isRolling(piece) {
        return piece.isDigit
      })
      .map(function readCharacter(piece) {
        return piece.character
      })
      .join('')

    expect(rollingText).toBe('120450')
  })
})

describe('the default format of a number ticker', function describeFormat() {
  test('puts a comma between the thousands', function groupsThousands() {
    expect(writeWithCommas(950)).toBe('950')
    expect(writeWithCommas(48250)).toBe('48,250')
    expect(writeWithCommas(1000000)).toBe('1,000,000')
  })

  test('leaves the decimals and the minus alone', function keepsTheRest() {
    expect(writeWithCommas(-1234.5678)).toBe('-1,234.5678')
  })
})
