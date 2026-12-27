import { describe, expect, test } from 'vitest'

import { cleanUserName, LONGEST_USER_NAME } from './user-name'

function writesANameTheAllowedWay() {
  expect(cleanUserName('Noa Clay')).toBe('noa.clay')
}

function leavesOutOtherSigns() {
  expect(cleanUserName('@noa-clay!')).toBe('noaclay')
  expect(cleanUserName('Zoë')).toBe('zo')
}

function keepsAUserNameThatIsFine() {
  expect(cleanUserName('noa_levi.27')).toBe('noa_levi.27')
}

function staysShortEnough() {
  expect(cleanUserName('n'.repeat(60))).toHaveLength(LONGEST_USER_NAME)
}

describe('typing a user name', function describeUserName() {
  test('small letters, and dots for spaces', writesANameTheAllowedWay)
  test('leaves out signs that are not allowed', leavesOutOtherSigns)
  test('keeps a user name that is fine', keepsAUserNameThatIsFine)
  test('never gets longer than allowed', staysShortEnough)
})
