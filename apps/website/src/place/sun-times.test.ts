import { afterEach, expect, test, vi } from 'vitest'

import { readSunDay } from './sun-times'

const lisbon = { latitude: 38.714, longitude: -9.139 }
const tromso = { latitude: 69.649, longitude: 18.956 }
const HALF_AN_HOUR = 30

// The clock of the device, as minutes behind London.
function useClock(minutesBehindLondon: number) {
  vi.spyOn(Date.prototype, 'getTimezoneOffset').mockReturnValue(
    minutesBehindLondon,
  )
}

afterEach(function restoreClock() {
  vi.restoreAllMocks()
})

test('the longest day in Lisbon goes from 6:12 to 21:05', () => {
  useClock(-60)

  const day = readSunDay(lisbon, new Date(2027, 5, 21, 12))

  expect(Math.abs(day.sunrise - 372)).toBeLessThan(4)
  expect(Math.abs(day.sunset - 1265)).toBeLessThan(4)
})

test('the shortest day in Lisbon goes from 7:51 to 17:18', () => {
  useClock(0)

  const day = readSunDay(lisbon, new Date(2027, 11, 21, 12))

  expect(Math.abs(day.sunrise - 471)).toBeLessThan(4)
  expect(Math.abs(day.sunset - 1038)).toBeLessThan(4)
})

test('far in the north the sun stays up in summer and down in winter', () => {
  useClock(-60)

  const summer = readSunDay(tromso, new Date(2027, 5, 21, 12))
  const winter = readSunDay(tromso, new Date(2027, 11, 21, 12))
  const nightMinutes = (summer.sunrise - summer.sunset + 1440) % 1440

  expect(nightMinutes).toBeLessThan(HALF_AN_HOUR)
  expect(winter.sunset - winter.sunrise).toBeLessThan(HALF_AN_HOUR)
})
