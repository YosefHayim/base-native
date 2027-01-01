import { expect, test } from 'vitest'

import copy from './account.json'
import { writeHint } from './account-hints'
import {
  type AccountStart,
  createNewMember,
  hasTeam,
  isSameEmail,
  judgeTry,
  pickEmailCode,
  pickFirstMember,
} from './account-rules'
import { listFirstScreens } from './account-steps'
import type { AccountServer } from './use-account'

const everyStart: AccountStart[] = [
  'welcome',
  'sign-up',
  'sign-in',
  'forgot-password',
  'email-code',
  'new-password',
  'two-factor',
  'questions',
  'notifications',
  'privacy',
  'invite',
  'unlock',
]

const doNothing = async function doNothing() {
  return undefined
}

function openServer(changes: Partial<AccountServer> = {}): AccountServer {
  return {
    member: pickFirstMember('sign-in'),
    change() {},
    emailCode: pickEmailCode(0),
    isCodeClosed: false,
    isPasswordClosed: false,
    isPinClosed: false,
    signUp: doNothing,
    signIn: doNothing,
    sendCode: doNothing,
    checkEmailCode: doNothing,
    finishSignUp() {},
    signUpWithoutCode() {},
    savePassword: doNothing,
    checkPin: doNothing,
    inviteFriends: doNothing,
    ...changes,
  }
}

test('a wrong code can be tried again', function wrongCode() {
  expect(judgeTry({ typed: '111111', right: '204060', wrongCount: 0 })).toBe(
    'wrong',
  )
  expect(judgeTry({ typed: '204060', right: '204060', wrongCount: 1 })).toBe(
    'right',
  )
})

test('the third wrong try closes the door, even for the right code', function tooManyTries() {
  expect(judgeTry({ typed: '333333', right: '204060', wrongCount: 2 })).toBe(
    'too-many',
  )
  expect(judgeTry({ typed: '204060', right: '204060', wrongCount: 3 })).toBe(
    'too-many',
  )
})

test('a new email brings another code than the one before', function anotherCode() {
  expect(pickEmailCode(1)).not.toBe(pickEmailCode(0))
  expect(pickEmailCode(2)).not.toBe(pickEmailCode(1))
})

test('an email is the same with capitals and spaces around it', function sameEmail() {
  expect(isSameEmail(' Noa.Levi@Example.com ', 'noa.levi@example.com')).toBe(
    true,
  )
  expect(isSameEmail('', 'noa.levi@example.com')).toBe(false)
})

test('nothing is decided for somebody who has just signed up', function newMember() {
  const member = createNewMember(copy.person)

  expect(member.privacyIds).toBeNull()
  expect(member.notifications).toBe('unasked')
  expect(member.hasSecondStep).toBe(false)
  expect(hasTeam(member)).toBe(false)
})

test('every page starts at its own screen', function ownScreen() {
  for (const startsAt of everyStart) {
    const screens = listFirstScreens(startsAt)

    expect(screens.at(-1)?.name).toBe(startsAt)
  }
})

test('every first screen says how to go on', function helpEverywhere() {
  for (const startsAt of everyStart) {
    const screen = listFirstScreens(startsAt).at(-1)
    const server = openServer({ member: pickFirstMember(startsAt) })
    const hint = writeHint({ screen, server, hasOpenCodes: false })

    expect(hint).not.toBe('')
    expect(hint).not.toContain('{')
  }
})

test('a password that somebody chose never stands beside the phone', function ownPassword() {
  const account = { ...copy.person, password: 'my-own-secret' }
  const server = openServer({ member: createNewMember(account) })

  for (const email of ['', account.email]) {
    const hint = writeHint({
      screen: { name: 'sign-in', hasWayBack: true, email },
      server,
      hasOpenCodes: false,
    })

    expect(hint).not.toContain('my-own-secret')
  }
})

test('after too many tries the hint shows the way out', function closedDoor() {
  const hint = writeHint({
    screen: { name: 'pin' },
    server: openServer({ isPinClosed: true }),
    hasOpenCodes: false,
  })

  expect(hint).not.toContain(copy.pin)
})
