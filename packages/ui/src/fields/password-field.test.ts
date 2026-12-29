import { describe, expect, it } from 'vitest'

import { type PasswordRule, readStrength } from './password-field-strength'

const rules: PasswordRule[] = [
  { id: 'long', label: 'Long', check: isLong },
  { id: 'digit', label: 'Digit', check: hasSeven },
]

function isLong(typedPassword: string) {
  return typedPassword.length >= 8
}

function hasSeven(typedPassword: string) {
  return typedPassword.includes('7')
}

describe('password strength', function describeStrength() {
  it('is empty before anything is typed', function checkEmpty() {
    expect(readStrength({ typedPassword: '', rules })).toBe(0)
  })

  it('shows one part as soon as something is typed', function checkFirst() {
    expect(readStrength({ typedPassword: 'a', rules })).toBe(1)
  })

  it('is not full for a short password that meets every rule', function check() {
    expect(readStrength({ typedPassword: 'abcdefg7', rules })).toBe(3)
  })

  it('is full when every rule is met with 12 characters', function check() {
    expect(readStrength({ typedPassword: 'abcdefghijk7', rules })).toBe(4)
  })

  it('is not full for a long password that misses a rule', function check() {
    expect(readStrength({ typedPassword: 'abcdefghijkl', rules })).toBe(1)
  })

  it('judges length and variety without rules', function check() {
    expect(readStrength({ typedPassword: 'abc', rules: [] })).toBe(1)
    expect(readStrength({ typedPassword: 'abcdefgH', rules: [] })).toBe(2)
    expect(readStrength({ typedPassword: 'Harbor-lamp-27', rules: [] })).toBe(4)
  })
})
