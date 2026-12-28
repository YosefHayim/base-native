import { describe, expect, test } from 'vitest'

import {
  findNearestFree,
  findSlotByKey,
  hasFewLeft,
  isInComingWeek,
  listSlotDays,
  listSlotsOfDay,
  placeSlots,
  readDayRooms,
  readDayStep,
  splitIntoRows,
  type TimeSlot,
} from './time-slots-rules'
import { readDayKey } from './week-strip-days'

const LONDON = 'Europe/London'

function at(moment: string, more: Partial<TimeSlot> = {}): TimeSlot {
  return { start: new Date(`${moment}:00Z`), ...more }
}

function readTimes(slots: readonly { minutes: number }[]) {
  return slots.map(function readTime({ minutes }) {
    return minutes / 60
  })
}

describe('a time in a time zone', function describeZones() {
  test('stands on the day and at the hour of that place', function placesInZone() {
    const slot = at('2027-03-16T22:30')
    const [inLondon] = placeSlots([slot], LONDON)
    const [inTokyo] = placeSlots([slot], 'Asia/Tokyo')

    expect(inLondon).toMatchObject({ dayKey: '2027-03-16', minutes: 22.5 * 60 })
    expect(inTokyo).toMatchObject({ dayKey: '2027-03-17', minutes: 7.5 * 60 })
    expect(inTokyo?.part).toBe('morning')
  })

  test('at midnight is the start of a day, not hour 24', function readsMidnight() {
    const [midnight] = placeSlots([at('2027-03-16T00:00')], LONDON)

    expect(midnight).toMatchObject({ dayKey: '2027-03-16', minutes: 0 })
  })

  test('stands in the order of the clock', function sortsSlots() {
    const slots = [at('2027-03-16T15:00'), at('2027-03-16T09:00')]

    expect(readTimes(placeSlots(slots, LONDON))).toEqual([9, 15])
  })
})

describe('the days', function describeDays() {
  test('include one without any time between two others', function keepsEmptyDay() {
    const placedSlots = placeSlots(
      [at('2027-03-15T09:00'), at('2027-03-17T09:00')],
      LONDON,
    )

    expect(listSlotDays({ placedSlots }).map(readDayKey)).toEqual([
      '2027-03-15',
      '2027-03-16',
      '2027-03-17',
    ])
  })

  test('are there before any time has loaded', function showsDaysEarly() {
    const days = listSlotDays({
      placedSlots: [],
      minDate: new Date(2027, 2, 30),
      maxDate: new Date(2027, 3, 1),
    })

    expect(days.map(readDayKey)).toEqual([
      '2027-03-30',
      '2027-03-31',
      '2027-04-01',
    ])
  })

  test('say which parts still have room', function readsRooms() {
    const placedSlots = placeSlots(
      [
        at('2027-03-16T11:59', { taken: true }),
        at('2027-03-16T12:00', { left: 0 }),
        at('2027-03-16T16:59'),
      ],
      LONDON,
    )

    expect(readDayRooms(placedSlots)).toEqual([
      { part: 'morning', room: 'full' },
      { part: 'afternoon', room: 'free' },
      { part: 'evening', room: 'none' },
    ])
  })
})

describe('a day without room', function describeFullDay() {
  const placedSlots = placeSlots(
    [
      at('2027-03-15T09:00'),
      at('2027-03-15T10:00'),
      at('2027-03-16T09:00', { taken: true }),
      at('2027-03-18T09:00', { taken: true }),
      at('2027-03-18T14:00'),
    ],
    LONDON,
  )

  test('leads to the next free time', function findsNext() {
    expect(findNearestFree(placedSlots, '2027-03-16')).toMatchObject({
      dayKey: '2027-03-18',
      minutes: 14 * 60,
    })
  })

  test('at the end leads back to the closest one before', function findsBefore() {
    expect(findNearestFree(placedSlots, '2027-03-19')).toMatchObject({
      dayKey: '2027-03-18',
    })
    expect(
      findNearestFree(placedSlots.slice(0, 3), '2027-03-16'),
    ).toMatchObject({ dayKey: '2027-03-15', minutes: 10 * 60 })
  })

  test('leads nowhere when everything is taken', function findsNothing() {
    expect(findNearestFree(placedSlots.slice(2, 4), '2027-03-16')).toBeNull()
  })
})

test('a time with no place left can not be booked', function closesFullTime() {
  const [full, open] = placeSlots(
    [at('2027-03-16T09:00', { left: 0 }), at('2027-03-16T10:00', { left: 1 })],
    LONDON,
  )

  expect(full).toMatchObject({ isFree: false })
  expect(open).toMatchObject({ isFree: true })
})

test('only three places or fewer are called few', function namesFew() {
  expect(hasFewLeft(at('2027-03-16T09:00', { left: 3 }))).toBe(true)
  expect(hasFewLeft(at('2027-03-16T09:00', { left: 4 }))).toBe(false)
  expect(hasFewLeft(at('2027-03-16T09:00', { left: 0 }))).toBe(false)
  expect(hasFewLeft(at('2027-03-16T09:00'))).toBe(false)
})

describe('a free day is called by its weekday', function describeWeekday() {
  test('in the six days that follow', function namesSoonDays() {
    expect(isInComingWeek('2027-03-16', '2027-03-15')).toBe(true)
    expect(isInComingWeek('2027-03-21', '2027-03-15')).toBe(true)
  })

  test('and by its date later or earlier, or Monday could be any', function namesFarDays() {
    expect(isInComingWeek('2027-03-22', '2027-03-15')).toBe(false)
    expect(isInComingWeek('2027-03-12', '2027-03-15')).toBe(false)
  })
})

describe('the row of days', function describeRow() {
  test('cuts a day in half when more days follow', function showsHalfADay() {
    expect(readDayStep(216, 10) * 3.5).toBeCloseTo(216, -1)
    expect(readDayStep(290, 10) * 4.5).toBeCloseTo(290, -1)
  })

  test('stays narrow when every day fits', function keepsUsualStep() {
    expect(readDayStep(320, 5)).toBe(readDayStep(900, 5))
  })
})

describe('an arrow key', function describeKeys() {
  // 9:00  10:00  11:00 (taken)
  // 12:00 (taken)  13:00 (taken)  14:00
  const slots = placeSlots(
    [
      at('2027-03-16T09:00'),
      at('2027-03-16T10:00'),
      at('2027-03-16T11:00', { taken: true }),
      at('2027-03-16T12:00', { taken: true }),
      at('2027-03-16T13:00', { taken: true }),
      at('2027-03-16T14:00'),
    ],
    LONDON,
  )
  const rows = splitIntoRows(listSlotsOfDay(slots, '2027-03-16'), 3)

  function press(key: string, hour: number, isRightToLeft = false) {
    const from = slots.find(function isAtHour({ minutes }) {
      return minutes == hour * 60
    })

    if (from == null) {
      throw new Error('No such time')
    }

    const next = findSlotByKey({ rows, from, key, isRightToLeft })

    return next && next.minutes / 60
  }

  test('passes over taken times', function skipsTaken() {
    expect(press('ArrowRight', 10)).toBe(14)
    expect(press('ArrowLeft', 14)).toBe(10)
  })

  test('goes the other way where reading starts at the right', function mirrors() {
    expect(press('ArrowLeft', 9, true)).toBe(10)
  })

  test('up and down goes to the closest free time', function movesRows() {
    expect(press('ArrowDown', 9)).toBe(14)
    expect(press('ArrowUp', 14)).toBe(10)
  })

  test('stops at the ends', function stopsAtEnds() {
    expect(press('ArrowLeft', 9)).toBeNull()
    expect(press('ArrowDown', 14)).toBeNull()
    expect(press('Tab', 9)).toBeNull()
  })
})
