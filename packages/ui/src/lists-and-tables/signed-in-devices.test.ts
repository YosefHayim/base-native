import { describe, expect, test } from 'vitest'

import {
  findDevice,
  hasKnownPlace,
  listOtherDevices,
  type SignedInDevice,
  writeAppAndPlace,
  writeLastActive,
} from './signed-in-devices-rules'
import { englishSignedInDevicesWords } from './signed-in-devices-words'

// A Tuesday, half past two in the afternoon.
const now = new Date(2027, 0, 12, 14, 30)

const phone: SignedInDevice = {
  id: 'phone',
  name: 'Pixel 11',
  place: 'Haifa, Israel',
  lastActiveAt: now,
}
const laptop: SignedInDevice = {
  id: 'laptop',
  name: 'MacBook Pro',
  app: 'Chrome',
  place: 'Haifa, Israel',
  lastActiveAt: new Date(2027, 0, 12, 9, 0),
}
const tablet: SignedInDevice = {
  id: 'tablet',
  name: 'Galaxy Tab',
  lastActiveAt: new Date(2027, 0, 12, 13, 0),
}
const mystery: SignedInDevice = { id: 'mystery', name: 'Unknown device' }

function writeTimeOf(lastActiveAt: Date | null) {
  return writeLastActive(
    { ...phone, lastActiveAt },
    { now, locale: 'en-US', words: englishSignedInDevicesWords },
  )
}

describe('the order of the devices', function describeOrder() {
  test('starts with the one used last, and ends with the ones without a time', function sorts() {
    const others = listOtherDevices([mystery, laptop, phone, tablet], 'phone')

    expect(others).toEqual([tablet, laptop, mystery])
  })

  test('leaves out this device', function leavesOutThisOne() {
    expect(listOtherDevices([phone], 'phone')).toEqual([])
  })

  test('counts every device as another one when this one is not in the list', function keepsAll() {
    expect(findDevice([laptop, tablet], 'phone')).toBeNull()
    expect(listOtherDevices([laptop, tablet], 'phone')).toHaveLength(2)
  })
})

describe('when a device was used last', function describeTime() {
  test('is now for the last two minutes', function saysNow() {
    expect(writeTimeOf(new Date(2027, 0, 12, 14, 28, 30))).toBe('Active now')
  })

  test('is now when the clock of the server is ahead', function trustsServer() {
    expect(writeTimeOf(new Date(2027, 0, 12, 14, 33))).toBe('Active now')
  })

  test('is told in minutes and then in hours', function countsUp() {
    expect(writeTimeOf(new Date(2027, 0, 12, 13, 31))).toBe(
      'Active 59 minutes ago',
    )
    expect(writeTimeOf(new Date(2027, 0, 12, 13, 30))).toBe('Active 1 hour ago')
    expect(writeTimeOf(new Date(2027, 0, 12, 0, 5))).toBe('Active 14 hours ago')
  })

  test('is yesterday after midnight, also when that is some hours ago', function crossesMidnight() {
    expect(writeTimeOf(new Date(2027, 0, 11, 23, 55))).toBe(
      'Last active: yesterday',
    )
  })

  test('is a weekday this week, and a date before that', function namesDays() {
    expect(writeTimeOf(new Date(2027, 0, 8, 10, 0))).toBe('Last active: Friday')
    expect(writeTimeOf(new Date(2027, 0, 2, 10, 0))).toBe(
      'Last active: January 2',
    )
    expect(writeTimeOf(new Date(2026, 10, 3, 10, 0))).toBe(
      'Last active: November 3, 2026',
    )
  })

  test('is unknown without a time, or with one that nobody can read', function admitsIt() {
    expect(writeTimeOf(null)).toBe('Last active: unknown')
    expect(writeTimeOf(new Date('not a date'))).toBe('Last active: unknown')
  })
})

describe('where a device is', function describePlace() {
  test('stands after the app that is signed in', function joinsBoth() {
    expect(writeAppAndPlace(laptop, 'Unknown place')).toBe(
      'Chrome · Haifa, Israel',
    )
    expect(writeAppAndPlace(phone, 'Unknown place')).toBe('Haifa, Israel')
  })

  test('is called unknown and is never left out', function admitsIt() {
    expect(writeAppAndPlace(mystery, 'Unknown place')).toBe('Unknown place')
    expect(writeAppAndPlace({ ...phone, place: '  ' }, 'Unknown place')).toBe(
      'Unknown place',
    )
  })

  test('needs a note about mistakes only when a place is shown', function notesPlaces() {
    expect(hasKnownPlace([mystery, laptop])).toBe(true)
    expect(hasKnownPlace([mystery, tablet])).toBe(false)
  })
})
