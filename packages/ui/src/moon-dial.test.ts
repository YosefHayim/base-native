import { afterEach, describe, expect, test, vi } from 'vitest'

import { findDarkSide, writeShadow } from './moon-dial-shadow'
import {
  addDays,
  findPhaseDay,
  type MoonPhase,
  readDateAfterKey,
  readLitShare,
  readLitShareOfDay,
  readMoonAngle,
  readPhaseOfDay,
} from './moon-dial-sky'

// Times in UTC from "Six Millennium Catalog of Phases of the Moon" by Fred
// Espenak, NASA GSFC: https://eclipse.gsfc.nasa.gov/phase/phasecat.html
const NEW_MOONS = [
  '1969-07-14T14:11Z',
  '1987-09-23T03:08Z',
  '2001-06-21T11:58Z',
  '2016-03-09T01:54Z',
  '2024-04-08T18:21Z',
  '2026-08-12T17:37Z',
  '2027-08-02T10:05Z',
  '2050-11-14T13:41Z',
]

const FULL_MOONS = [
  '1969-07-29T02:45Z',
  '1987-10-07T04:12Z',
  '2001-01-09T20:24Z',
  '2016-11-14T13:52Z',
  '2024-08-19T18:26Z',
  '2026-03-03T11:38Z',
  '2027-02-20T23:23Z',
  '2050-10-30T03:16Z',
]

const QUARTERS = [
  { moment: '1969-07-22T12:09Z', angle: 90 },
  { moment: '2026-05-23T11:11Z', angle: 90 },
  { moment: '2026-12-30T18:59Z', angle: 270 },
  { moment: '2050-07-11T09:46Z', angle: 270 },
]

// The moon moves half a degree in an hour, so this is less than ten minutes.
const NEAREST_DEGREE_PARTS = 0.08

function readAngleAt(moment: string): number {
  return readMoonAngle(new Date(moment).getTime())
}

function measureAngleBetween(oneAngle: number, otherAngle: number): number {
  const difference = Math.abs(oneAngle - otherAngle)

  return Math.min(difference, 360 - difference)
}

// Noon where the test runs, so the calendar day is the one that is written.
function openNoon(year: number, month: number, day: number): Date {
  return new Date(year, month - 1, day, 12)
}

describe('the true moon', function describeMoon() {
  test.each(NEW_MOONS)('is new at %s', function meetsSun(moment) {
    const distance = measureAngleBetween(readAngleAt(moment), 0)

    expect(distance).toBeLessThan(NEAREST_DEGREE_PARTS)
    expect(readLitShare(readAngleAt(moment))).toBeCloseTo(0, 4)
  })

  test.each(FULL_MOONS)('is full at %s', function facesSun(moment) {
    const distance = measureAngleBetween(readAngleAt(moment), 180)

    expect(distance).toBeLessThan(NEAREST_DEGREE_PARTS)
    expect(readLitShare(readAngleAt(moment))).toBeCloseTo(1, 4)
  })

  test.each(QUARTERS)('is half at $moment', function isHalf({ moment, angle }) {
    const distance = measureAngleBetween(readAngleAt(moment), angle)

    expect(distance).toBeLessThan(NEAREST_DEGREE_PARTS)
    expect(readLitShare(readAngleAt(moment))).toBeCloseTo(0.5, 2)
  })
})

describe('the name of a day', function describeNames() {
  test('is full moon only on the day it gets full', function namesFullDay() {
    expect(readPhaseOfDay(openNoon(2026, 5, 31))).toBe('fullMoon')
    expect(readPhaseOfDay(openNoon(2026, 5, 29))).toBe('waxingGibbous')
    expect(readPhaseOfDay(openNoon(2026, 6, 2))).toBe('waningGibbous')
  })

  test('follows the month from new to new', function namesMonth() {
    expect(readPhaseOfDay(openNoon(2026, 11, 9))).toBe('newMoon')
    expect(readPhaseOfDay(openNoon(2026, 11, 13))).toBe('waxingCrescent')
    expect(readPhaseOfDay(openNoon(2026, 11, 17))).toBe('firstQuarter')
    expect(readPhaseOfDay(openNoon(2026, 11, 21))).toBe('waxingGibbous')
    expect(readPhaseOfDay(openNoon(2026, 11, 24))).toBe('fullMoon')
    expect(readPhaseOfDay(openNoon(2026, 12, 1))).toBe('lastQuarter')
    expect(readPhaseOfDay(openNoon(2026, 12, 5))).toBe('waningCrescent')
  })
})

// On most of these days the moon is full, new or half at another hour than nine
// in the evening. The share has to fit the name of the day all the same.
function readSharesOfNamedDays(phase: MoonPhase): number[] {
  const eveningsOfTheYear = Array.from(
    { length: 365 },
    function openEvening(_, position) {
      return new Date(2026, 0, position + 1, 21)
    },
  )

  return eveningsOfTheYear
    .filter(function hasPhase(evening) {
      return readPhaseOfDay(evening) == phase
    })
    .map(function readPercent(evening) {
      return Math.round(readLitShareOfDay(evening) * 100)
    })
}

describe('how much of the moon is lit', function describeLitShare() {
  afterEach(function goBackToTheOwnZone() {
    vi.unstubAllEnvs()
  })

  test.each([
    'UTC',
    'Asia/Jerusalem',
    'Pacific/Auckland',
    'America/Los_Angeles',
  ])('fits the name of the day for a reader in %s', function fitsTheName(zone) {
    vi.stubEnv('TZ', zone)

    expect(new Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(zone)
    expect(new Set(readSharesOfNamedDays('fullMoon'))).toEqual(new Set([100]))
    expect(new Set(readSharesOfNamedDays('newMoon'))).toEqual(new Set([0]))
    expect(new Set(readSharesOfNamedDays('firstQuarter'))).toEqual(
      new Set([50]),
    )
    expect(new Set(readSharesOfNamedDays('lastQuarter'))).toEqual(new Set([50]))
  })

  test('is the share of its own hour on a day between', function readsTheHour() {
    const evening = new Date(2026, 7, 21, 21)

    expect(readPhaseOfDay(evening)).toBe('waxingGibbous')
    expect(readLitShareOfDay(evening)).toBe(
      readLitShare(readMoonAngle(evening.getTime())),
    )
  })
})

describe('moving through the days', function describeDays() {
  test('the next full moon after a full moon is a month later', function findsNext() {
    const nextFullMoon = findPhaseDay({
      from: openNoon(2026, 11, 24),
      direction: 'forward',
      phases: ['fullMoon'],
    })

    expect(nextFullMoon.getMonth()).toBe(11)
    expect([23, 24]).toContain(nextFullMoon.getDate())
  })

  test('an arrow is one day, over the end of a year too', function movesOneDay() {
    const lastDay = openNoon(2026, 12, 31)

    expect(readDateAfterKey({ key: 'ArrowRight', date: lastDay })).toEqual(
      openNoon(2027, 1, 1),
    )
    expect(addDays(openNoon(2028, 3, 1), -1)).toEqual(openNoon(2028, 2, 29))
  })

  test('a page goes to the next quarter, forward and back', function movesOneQuarter() {
    const date = openNoon(2026, 11, 20)

    expect(readDateAfterKey({ key: 'PageUp', date })).toEqual(
      openNoon(2026, 11, 24),
    )
    expect(readDateAfterKey({ key: 'PageDown', date })).toEqual(
      openNoon(2026, 11, 17),
    )
  })
})

describe('the picture', function describePicture() {
  test('a growing moon is lit on the right, a shrinking one on the left', function lightsNorth() {
    expect(findDarkSide({ moonAngle: 60, hemisphere: 'north' })).toBe('left')
    expect(findDarkSide({ moonAngle: 300, hemisphere: 'north' })).toBe('right')
  })

  test('south of the equator it is the other way around', function lightsSouth() {
    expect(findDarkSide({ moonAngle: 60, hemisphere: 'south' })).toBe('right')
    expect(findDarkSide({ moonAngle: 300, hemisphere: 'south' })).toBe('left')
  })

  test('the shadow covers all of a new moon and nothing of a full one', function coversMoon() {
    // The edge of the shadow lies on the right rim, then on the left one.
    expect(writeShadow({ moonAngle: 0, radius: 10 })).toBe(
      'M0 -10A10 10 0 0 0 0 10A10 10 0 0 0 0 -10Z',
    )
    expect(writeShadow({ moonAngle: 180, radius: 10 })).toBe(
      'M0 -10A10 10 0 0 0 0 10A10 10 0 0 1 0 -10Z',
    )
  })
})
