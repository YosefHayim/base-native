import { describe, expect, test } from 'vitest'

import {
  canSendTo,
  listWrittenLines,
  readDefaultAddress,
  readNextDefault,
  type SavedAddress,
} from './address-book-rules'

const home: SavedAddress = {
  id: 'home',
  name: 'Home',
  lines: ['Lindenstraße 14', '10969 Berlin', 'Germany'],
}

const work: SavedAddress = {
  id: 'work',
  name: 'Work',
  lines: ['〒100-0005', '東京都千代田区丸の内1-9-1', 'Japan'],
}

const parents: SavedAddress = {
  id: 'parents',
  name: 'Parents',
  lines: ['12 Orchard Lane', '', 'Galway', 'Ireland'],
}

describe('the default address', function describeDefault() {
  test('is the one that was chosen as the default', function staysChosen() {
    expect(readDefaultAddress([home, work], 'work')).toBe(work)
  })

  test('is the only address without choosing it', function takesTheOnlyOne() {
    expect(readDefaultAddress([home], null)).toBe(home)
  })

  test('does not exist without addresses', function hasNone() {
    expect(readDefaultAddress([], 'home')).toBeNull()
  })

  test('goes to the first address left when it is removed', function goesOn() {
    expect(readNextDefault([home, work, parents], 'work', 'work')).toBe(home)
    expect(readNextDefault([home, work, parents], 'home', 'home')).toBe(work)
  })

  test('stays where it is when another address is removed', function staysPut() {
    expect(readNextDefault([home, work], 'home', 'work')).toBeNull()
  })

  test('goes to nobody when the last address is removed', function endsWithTheLast() {
    expect(readNextDefault([home], 'home', 'home')).toBeNull()
  })
})

test('an address keeps the lines and the order of its country', function keepsOrder() {
  expect(listWrittenLines(work)).toEqual(work.lines)
  expect(listWrittenLines(parents)).toEqual([
    '12 Orchard Lane',
    'Galway',
    'Ireland',
  ])
})

test('nothing is sent to an address with a problem', function refusesProblem() {
  expect(canSendTo(home)).toBe(true)
  expect(canSendTo({ ...home, problem: 'We do not deliver there' })).toBe(false)
})
