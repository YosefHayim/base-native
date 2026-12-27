import { expect, test } from 'vitest'

import { readProblem, tidyCode } from './coupon-field-rules'

const words = {
  wrongLabel: 'This code does not exist',
  expiredLabel: 'This code has ended',
}

test('a code is found however it was copied or typed', function tidiesCode() {
  expect(tidyCode(' spring 15 ')).toBe('SPRING15')
  expect(tidyCode('\u200bSpring15\n')).toBe('SPRING15')
  expect(tidyCode('summer-27')).toBe('SUMMER-27')
  expect(tidyCode('   ')).toBe('')
})

test('a code that does not work says why', function saysWhy() {
  const endedMessage = 'This code ended on 28 February'

  expect(readProblem({ status: 'wrong' }, words)).toBe(words.wrongLabel)
  expect(readProblem({ status: 'expired' }, words)).toBe(words.expiredLabel)
  expect(readProblem({ status: 'expired', message: endedMessage }, words)).toBe(
    endedMessage,
  )
  expect(
    readProblem({ status: 'refused', message: 'From $50.00' }, words),
  ).toBe('From $50.00')
})

test('a code that works has no problem', function hasNoProblem() {
  expect(readProblem({ status: 'applied', savings: 0 }, words)).toBeNull()
})
