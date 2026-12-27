import { describe, expect, test } from 'vitest'

import {
  findClosestTime,
  listAllowedTimes,
  readClockTime,
  readTwelveHour,
  readTypedTime,
  stepTime,
  writeClockTime,
} from './time-picker-rules'

function readOnTwelveHours(typedText: string, chosenTime: string | null) {
  let time: number | null = null

  if (chosenTime != null) {
    time = readClockTime(chosenTime)
  }

  return showTime(
    readTypedTime({ typedText, hasTwelveHours: true, chosenTime: time }),
  )
}

function readOnFullDay(typedText: string) {
  return showTime(
    readTypedTime({ typedText, hasTwelveHours: false, chosenTime: null }),
  )
}

function showTime(time: number | null) {
  if (time == null) {
    return null
  }

  return writeClockTime(time)
}

function listBetween(earliest: string, latest: string, minuteStep: number) {
  const allowedTimes = listAllowedTimes({
    earliest: readClockTime(earliest),
    latest: readClockTime(latest),
    minuteStep,
  })

  return allowedTimes.map(writeClockTime)
}

describe('the time an app keeps', function describeClockTime() {
  test('goes in and out unchanged', function keepTime() {
    expect(readClockTime('14:30')).toBe(870)
    expect(writeClockTime(870)).toBe('14:30')
    expect(writeClockTime(5)).toBe('00:05')
  })

  test('refuses what no clock shows', function refuseTime() {
    expect(readClockTime('24:00')).toBeNull()
    expect(readClockTime('12:60')).toBeNull()
    expect(readClockTime('noon')).toBeNull()
  })

  test('calls midnight and noon twelve', function callTwelve() {
    expect(readTwelveHour(0)).toBe(12)
    expect(readTwelveHour(12 * 60)).toBe(12)
    expect(readTwelveHour(13 * 60)).toBe(1)
  })
})

describe('a typed time', function describeTypedTime() {
  test('may leave out the colon, the minutes and the dots', function readShort() {
    expect(readOnFullDay('9')).toBe('09:00')
    expect(readOnFullDay('930')).toBe('09:30')
    expect(readOnFullDay('2115')).toBe('21:15')
    expect(readOnFullDay('21h15')).toBe('21:15')
    expect(readOnFullDay('9.30 p.m.')).toBe('21:30')
  })

  test('12 am is midnight and 12 pm is noon', function readTwelves() {
    expect(readOnTwelveHours('12am', null)).toBe('00:00')
    expect(readOnTwelveHours('12 PM', null)).toBe('12:00')
  })

  test('without am or pm stays in the half that was chosen', function keepHalf() {
    expect(readOnTwelveHours('8', '20:30')).toBe('20:00')
    expect(readOnTwelveHours('8', '09:30')).toBe('08:00')
  })

  test('without am or pm and nothing chosen falls in the working day', function guessHalf() {
    expect(readOnTwelveHours('9', null)).toBe('09:00')
    expect(readOnTwelveHours('2', null)).toBe('14:00')
    expect(readOnTwelveHours('12:15', null)).toBe('12:15')
  })

  test('a full-day time is understood on a twelve-hour clock', function readFull() {
    expect(readOnTwelveHours('16:45', null)).toBe('16:45')
    expect(readOnTwelveHours('02:15', null)).toBe('02:15')
  })

  test('that no clock shows is refused', function refuseTyped() {
    expect(readOnFullDay('25')).toBeNull()
    expect(readOnFullDay('9:75')).toBeNull()
    expect(readOnFullDay('13 pm')).toBeNull()
    expect(readOnFullDay('soon')).toBeNull()
    expect(readOnFullDay('1:2:3')).toBeNull()
  })
})

describe('the times that can be chosen', function describeAllowedTimes() {
  test('stay on the steps between the earliest and the latest', function listDay() {
    expect(listBetween('09:10', '10:00', 15)).toEqual([
      '09:15',
      '09:30',
      '09:45',
      '10:00',
    ])
  })

  test('go through the night when the latest comes before the earliest', function listNight() {
    expect(listBetween('22:00', '02:00', 120)).toEqual([
      '00:00',
      '02:00',
      '22:00',
    ])
  })

  test('are the closest ones to a time that is not allowed', function findClosest() {
    const morningTimes = [540, 555, 570]

    expect(findClosestTime(547, morningTimes)).toBe(540)
    expect(findClosestTime(1200, morningTimes)).toBe(570)
    expect(findClosestTime(1200, [])).toBeNull()
  })

  test('follow each other and stop at the ends', function stepThrough() {
    const morningTimes = [540, 555, 570]

    expect(stepTime(555, 'later', morningTimes)).toBe(570)
    expect(stepTime(555, 'earlier', morningTimes)).toBe(540)
    expect(stepTime(570, 'later', morningTimes)).toBe(570)
    expect(stepTime(100, 'later', morningTimes)).toBe(540)
  })
})
