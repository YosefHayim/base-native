import { afterEach, expect, test, vi } from 'vitest'

import { joinWaitingList } from './join-waiting-list'

const joinRequest = {
  bookingServer: 'https://booking.test',
  email: 'maya@example.com',
  robotTrap: '',
}

function answerWith(status: number) {
  const askServer = vi.fn(async function answer(
    _address: string,
    _request: RequestInit,
  ) {
    return new Response('{}', { status })
  })

  vi.stubGlobal('fetch', askServer)

  return askServer
}

afterEach(function forgetServer() {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('somebody is only told to check the inbox once the server took the email', async function tellsTheTruth() {
  answerWith(202)
  expect(await joinWaitingList(joinRequest)).toBe('check-your-inbox')

  for (const status of [200, 404, 500, 503]) {
    answerWith(status)
    expect(await joinWaitingList(joinRequest)).toBe('failed')
  }
})

test('an address that the server refuses can be corrected', async function canBeCorrected() {
  answerWith(400)

  expect(await joinWaitingList(joinRequest)).toBe('wrong')
})

test('somebody who tried too often hears that they have to wait', async function hasToWait() {
  answerWith(429)

  expect(await joinWaitingList(joinRequest)).toBe('too-many')
})

test('without a connection nobody is told that an email is on its way', async function admitsFailure() {
  vi.spyOn(console, 'warn').mockImplementation(function stayQuiet() {})
  vi.stubGlobal('fetch', async function loseConnection() {
    throw new TypeError('Failed to fetch')
  })

  expect(await joinWaitingList(joinRequest)).toBe('failed')
})

test('the server gets the address, the app and the field for robots', async function sendsWhatTheServerReads() {
  const askServer = answerWith(202)

  await joinWaitingList({ ...joinRequest, robotTrap: 'http://spam.test' })

  const [address, request] = askServer.mock.calls[0] ?? []

  expect(address).toBe('https://booking.test/waiting-list')
  expect(JSON.parse(String(request?.body))).toEqual({
    email: 'maya@example.com',
    appName: 'booking',
    robotTrap: 'http://spam.test',
  })
})
