import { describe, expect, test } from 'vitest'

import {
  findStepBefore,
  listTwoFactorWays,
  mayBeTheClock,
  pickStepAfterCheck,
  splitKey,
} from '../two-factor-rules'

function offersTheSafestFirst() {
  expect(listTwoFactorWays({ text: true, app: true, passkey: true })).toEqual([
    'passkey',
    'app',
    'text',
  ])
  expect(listTwoFactorWays({ text: true, app: true, passkey: false })).toEqual([
    'app',
    'text',
  ])
}

function writesTheKeyInPieces() {
  expect(splitKey('DEMOKEYNOTREAL23')).toEqual(['DEMO', 'KEYN', 'OTRE', 'AL23'])
  expect(splitKey('demo keyn ot')).toEqual(['demo', 'keyn', 'ot'])
  expect(splitKey('')).toEqual([])
}

function goesBackToWhereItCameFrom() {
  expect(findStepBefore('code', 'app')).toBe('app')
  expect(findStepBefore('code', 'text')).toBe('phone')
  expect(findStepBefore('phone', 'text')).toBe('ways')
}

function neverGoesBackOnceItIsOn() {
  expect(findStepBefore('recovery', 'app')).toBeNull()
  expect(findStepBefore('done', 'app')).toBeNull()
}

function pointsAtTheClockAfterTwoWrongCodes() {
  expect(mayBeTheClock('app', 1)).toBe(false)
  expect(mayBeTheClock('app', 2)).toBe(true)
  expect(mayBeTheClock('text', 3)).toBe(false)
}

function leavesOutCodesNobodyGave() {
  expect(pickStepAfterCheck([])).toBe('done')
  expect(pickStepAfterCheck(['demo-0001'])).toBe('recovery')
}

describe('setting up two-factor', function describeTwoFactor() {
  test('the safest way stands first', offersTheSafestFirst)
  test('a key is written in groups of four', writesTheKeyInPieces)
  test('back leads to the step before', goesBackToWhereItCameFrom)
  test('there is no way back once it is on', neverGoesBackOnceItIsOn)
  test('two wrong codes point at the clock', pointsAtTheClockAfterTwoWrongCodes)
  test('without recovery codes it is done at once', leavesOutCodesNobodyGave)
})
