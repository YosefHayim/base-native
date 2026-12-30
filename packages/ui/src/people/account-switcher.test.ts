import { describe, expect, test } from 'vitest'

import {
  countUnreadElsewhere,
  findAccount,
  hasSomethingToChoose,
  readUnreadCount,
  type SwitcherAccount,
} from './account-switcher-rules'

const noa: SwitcherAccount = { id: 'noa', name: 'Noa Levi', unreadCount: 4 }
const studio: SwitcherAccount = {
  id: 'studio',
  name: 'Hanabi Studio',
  kind: 'workspace',
  unreadCount: 12,
}
const club: SwitcherAccount = {
  id: 'club',
  name: 'Rowing club',
  kind: 'workspace',
}

describe('the open account', function describeOpenAccount() {
  test('is the one the app names', function findsIt() {
    expect(findAccount([noa, studio], 'studio')).toBe(studio)
  })

  test('is never another one when it was removed', function takesNoOther() {
    expect(findAccount([noa, studio], 'club')).toBeNull()
    expect(findAccount([noa], null)).toBeNull()
  })
})

describe('unread messages', function describeUnread() {
  test('are counted for every account but the open one', function skipsOpenOne() {
    expect(countUnreadElsewhere([noa, studio, club], 'noa')).toBe(12)
    expect(countUnreadElsewhere([noa, studio, club], 'club')).toBe(16)
  })

  test('are counted for all of them while none is open', function countsAll() {
    expect(countUnreadElsewhere([noa, studio], null)).toBe(16)
  })

  test('are not counted for an account that is signed out', function skipsSignedOut() {
    expect(readUnreadCount({ ...studio, signedOut: true })).toBe(0)
    expect(
      countUnreadElsewhere([noa, { ...studio, signedOut: true }], 'noa'),
    ).toBe(0)
  })

  test('are never less than none', function staysAboveZero() {
    expect(readUnreadCount({ ...noa, unreadCount: -3 })).toBe(0)
    expect(readUnreadCount({ ...noa, unreadCount: Number.NaN })).toBe(0)
    expect(readUnreadCount({ ...noa, unreadCount: 2.7 })).toBe(2)
  })
})

describe('the list of accounts', function describeList() {
  test('has nothing to choose with only the open account', function staysClosed() {
    expect(hasSomethingToChoose([noa], 'noa', true)).toBe(false)
    expect(hasSomethingToChoose([], null, true)).toBe(false)
  })

  test('opens for a second account', function opensForTwo() {
    expect(hasSomethingToChoose([noa, club], 'noa', false)).toBe(true)
  })

  test('opens for the only account when it is not the open one', function opensToChoose() {
    expect(hasSomethingToChoose([noa], null, false)).toBe(true)
  })

  test('opens for the only account when it has to sign in again', function opensToSignIn() {
    const signedOutNoa = { ...noa, signedOut: true }

    expect(hasSomethingToChoose([signedOutNoa], 'noa', true)).toBe(true)
  })

  test('stays closed when the app has no way to sign in again', function staysClosedWithoutSignIn() {
    const signedOutNoa = { ...noa, signedOut: true }

    expect(hasSomethingToChoose([signedOutNoa], 'noa', false)).toBe(false)
  })
})
