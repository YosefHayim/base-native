import { describe, expect, test } from 'vitest'

import {
  dragRibbon,
  isCityAtWork,
  listSharedHours,
  readCityMoment,
  readFirstMidnight,
  readKeyedValue,
  resistPastTheEnds,
  snapToStep,
  writeHourMark,
  writeTime,
} from './time-zone-ribbon-hours'

const telAviv = { name: 'Tel Aviv', offset: 120 }
const lisbon = { name: 'Lisbon', offset: 0 }
const mumbai = { name: 'Mumbai', offset: 330, workStart: 600, workEnd: 1140 }
const saoPaulo = { name: 'São Paulo', offset: -180 }
const auckland = { name: 'Auckland', offset: 780 }
const honolulu = { name: 'Honolulu', offset: -600 }

const twentyFourHours = {
  hourCycle: 'h23',
  morningLabel: 'AM',
  afternoonLabel: 'PM',
} as const

const twelveHours = { ...twentyFourHours, hourCycle: 'h12' } as const

describe('the time in another city', function describeCityTime() {
  test('a half-hour offset moves the time by a half hour', function addsHalfHour() {
    const moment = readCityMoment({
      city: mumbai,
      homeCity: telAviv,
      value: 870,
    })

    expect(moment).toEqual({ dayShift: 0, minutes: 1080 })
  })

  test('after midnight there it is the next day', function countsNextDay() {
    const moment = readCityMoment({
      city: mumbai,
      homeCity: telAviv,
      value: 1230,
    })

    expect(moment).toEqual({ dayShift: 1, minutes: 0 })
  })

  test('before midnight there it is still the day before', function countsDayBefore() {
    const moment = readCityMoment({
      city: saoPaulo,
      homeCity: telAviv,
      value: 270,
    })

    expect(moment).toEqual({ dayShift: -1, minutes: 1410 })
  })
})

describe('working hours', function describeWorkingHours() {
  test('a workday includes its first minute and not its last', function includesStart() {
    const homeCity = lisbon

    expect(isCityAtWork({ city: lisbon, homeCity, value: 539 })).toBe(false)
    expect(isCityAtWork({ city: lisbon, homeCity, value: 540 })).toBe(true)
    expect(isCityAtWork({ city: lisbon, homeCity, value: 1080 })).toBe(false)
  })

  test('a night shift goes on after midnight', function followsNightShift() {
    const bakery = { ...lisbon, workStart: 1320, workEnd: 360 }

    expect(isCityAtWork({ city: bakery, homeCity: lisbon, value: 1380 })).toBe(
      true,
    )
    expect(isCityAtWork({ city: bakery, homeCity: lisbon, value: 60 })).toBe(
      true,
    )
    expect(isCityAtWork({ city: bakery, homeCity: lisbon, value: 720 })).toBe(
      false,
    )
  })

  test('the band covers only the hours when everyone works', function marksOverlap() {
    const sharedHours = listSharedHours([telAviv, lisbon, mumbai, saoPaulo])

    expect(sharedHours).toEqual([{ start: 840, end: 930 }])
  })

  test('two workdays can meet twice in one day', function marksBothOverlaps() {
    const longDay = { ...lisbon, workStart: 480, workEnd: 1320 }
    const farAway = { name: 'Far', offset: 720, workStart: 480, workEnd: 1320 }

    expect(listSharedHours([longDay, farAway])).toEqual([
      { start: 480, end: 600 },
      { start: 1200, end: 1320 },
    ])
  })

  test('midnight at a desk that never closes does not cut the band', function keepsOneBand() {
    const desk = { name: 'Desk', offset: 720, workStart: 0, workEnd: 1440 }

    expect(listSharedHours([lisbon, desk])).toEqual([{ start: 540, end: 1080 }])
  })

  test('cities that never work together have no band', function marksNothing() {
    expect(listSharedHours([telAviv, honolulu])).toEqual([])
  })
})

describe('the ribbon', function describeRibbon() {
  test('covers every hour that can pass the line, in every city', function coversTheDay() {
    for (const homeCity of [lisbon, auckland, honolulu]) {
      for (const city of [telAviv, mumbai, saoPaulo, auckland, honolulu]) {
        const start = readFirstMidnight(city, homeCity)
        const end = start + 3 * 1440
        const atStart = readCityMoment({ city, homeCity, value: start })

        expect(atStart.minutes).toBe(0)
        expect(start).toBeLessThanOrEqual(-720)
        expect(end).toBeGreaterThanOrEqual(1440 + 720)
      }
    }
  })

  test('pulled right it goes back in time, and forward from right to left', function followsFinger() {
    const move = { startMinutes: 720, movedX: 60, dayWidth: 1440 }

    expect(dragRibbon({ ...move, direction: 'ltr' })).toBe(660)
    expect(dragRibbon({ ...move, direction: 'rtl' })).toBe(780)
  })

  test('stays within one day', function staysInDay() {
    expect(snapToStep(-200, 30)).toBe(0)
    expect(snapToStep(1439, 30)).toBe(1410)
    expect(snapToStep(884, 30)).toBe(870)
  })

  test('gives way only a little past the ends of the day', function resists() {
    expect(resistPastTheEnds(-100, 30)).toBe(-25)
    expect(resistPastTheEnds(1510, 30)).toBe(1435)
    expect(resistPastTheEnds(700, 30)).toBe(700)
  })
})

describe('the keyboard', function describeKeyboard() {
  test('an arrow moves one step, mirrored from right to left', function movesOneStep() {
    const press = { key: 'ArrowRight', value: 870, step: 30 }

    expect(readKeyedValue({ ...press, direction: 'ltr' })).toBe(900)
    expect(readKeyedValue({ ...press, direction: 'rtl' })).toBe(840)
  })

  test('other keys stay with the page', function ignoresOtherKeys() {
    const press = { key: 'Tab', value: 870, step: 30 }

    expect(readKeyedValue({ ...press, direction: 'ltr' })).toBeNull()
  })
})

describe('the written time', function describeWrittenTime() {
  test('always has two digits on a 24-hour clock', function writesTwoDigits() {
    expect(writeTime(570, twentyFourHours)).toBe('09:30')
    expect(writeTime(0, twentyFourHours)).toBe('00:00')
  })

  test('midnight and noon are both 12 on a 12-hour clock', function writesTwelve() {
    expect(writeTime(0, twelveHours)).toBe('12:00 AM')
    expect(writeTime(720, twelveHours)).toBe('12:00 PM')
    expect(writeTime(870, twelveHours)).toBe('2:30 PM')
  })

  test('a whole hour on the ribbon has no minutes', function writesShortHour() {
    expect(writeHourMark(1080, 'h23')).toBe('18')
    expect(writeHourMark(1080, 'h12')).toBe('6')
    expect(writeHourMark(570, 'h23')).toBe('9:30')
  })
})
