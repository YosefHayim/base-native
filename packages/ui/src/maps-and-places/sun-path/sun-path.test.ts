import { describe, expect, test } from 'vitest'
import { MINUTES_IN_DAY } from '../dates-and-times/time-units'
import {
  dragSun,
  keepInDay,
  measureMoonOpacity,
  measureSpotOpacity,
  measureSunHeight,
  type PlacedLabel,
  placeAcross,
  placeDown,
  placeHorizon,
  placeLabels,
  readKeyedMinute,
  readTappedMinute,
  writeTime,
} from './sun-path-day'
import { pickSkyLight } from './sun-path-light'

const LISBON_IN_JUNE = { sunrise: 371, sunset: 1265 }
const TROMSO_IN_MAY = { sunrise: 80, sunset: 20 }

function meetsTheHorizonAtSunriseAndSunset() {
  expect(measureSunHeight(371, LISBON_IN_JUNE)).toBeCloseTo(0)
  expect(measureSunHeight(1265, LISBON_IN_JUNE)).toBeCloseTo(0)
}

function isUpByDayAndDownByNight() {
  expect(measureSunHeight(372, LISBON_IN_JUNE)).toBeGreaterThan(0)
  expect(measureSunHeight(1264, LISBON_IN_JUNE)).toBeGreaterThan(0)
  expect(measureSunHeight(370, LISBON_IN_JUNE)).toBeLessThan(0)
  expect(measureSunHeight(1266, LISBON_IN_JUNE)).toBeLessThan(0)
}

function staysUpUntilASunsetAfterMidnight() {
  expect(measureSunHeight(10, TROMSO_IN_MAY)).toBeGreaterThan(0)
  expect(measureSunHeight(50, TROMSO_IN_MAY)).toBeLessThan(0)
  expect(measureSunHeight(720, TROMSO_IN_MAY)).toBeGreaterThan(0)
}

function neverShowsWithTheMoon() {
  const plan = { ...LISBON_IN_JUNE, width: 320, height: 188 }
  const sunRadius = 11
  const horizon = placeHorizon(plan)
  const moonOpacities: number[] = []

  for (const minute of Array(MINUTES_IN_DAY).keys()) {
    const moonOpacity = measureMoonOpacity({ minute, plan, sunRadius })
    const isSunVisible = placeDown(minute, plan) - sunRadius < horizon

    if (isSunVisible) {
      expect(moonOpacity).toBe(0)
    }

    moonOpacities.push(moonOpacity)
  }

  expect(moonOpacities[60]).toBe(1)
}

function standsAloneOnAMark() {
  const plan = { ...LISBON_IN_JUNE, width: 320, height: 188 }
  const atSunset = { minute: 1265, plan, sunRadius: 11 }

  expect(measureSpotOpacity(1265, atSunset)).toBe(0)
  expect(measureSpotOpacity(371, atSunset)).toBe(1)
}

function staysWithinOneDay() {
  expect(keepInDay(-30)).toBe(0)
  expect(keepInDay(1440)).toBe(1439)
  expect(keepInDay(600.4)).toBe(600)
}

function writesHoursAndMinutes() {
  expect(writeTime(0)).toBe('00:00')
  expect(writeTime(371)).toBe('06:11')
  expect(writeTime(1439)).toBe('23:59')
}

function comesToAPressedSpot() {
  const width = 332
  const spot = placeAcross(600, width)

  expect(readTappedMinute(spot, width, 'ltr')).toBeCloseTo(600)
  expect(readTappedMinute(width - spot, width, 'rtl')).toBeCloseTo(600)
}

function followsTheFinger() {
  const drag = { startMinute: 600, movedX: 75, width: 332 }

  expect(dragSun({ ...drag, direction: 'ltr' })).toBe(960)
  expect(dragSun({ ...drag, direction: 'rtl' })).toBe(240)
}

function followsTheKeys() {
  const start = { minute: 600, step: 5, direction: 'ltr' } as const

  expect(readKeyedMinute({ ...start, key: 'ArrowRight' })).toBe(605)
  expect(readKeyedMinute({ ...start, key: 'ArrowLeft' })).toBe(595)
  expect(readKeyedMinute({ ...start, key: 'PageUp' })).toBe(660)
  expect(readKeyedMinute({ ...start, key: 'Home' })).toBe(0)
  expect(readKeyedMinute({ ...start, key: 'End' })).toBe(1439)
  expect(readKeyedMinute({ ...start, key: 'Tab' })).toBeNull()
}

function turnsTheArrowKeysAround() {
  const start = { minute: 600, step: 5, direction: 'rtl' } as const

  expect(readKeyedMinute({ ...start, key: 'ArrowRight' })).toBe(595)
  expect(readKeyedMinute({ ...start, key: 'ArrowLeft' })).toBe(605)
  expect(readKeyedMinute({ ...start, key: 'ArrowUp' })).toBe(605)
}

function expectRoomBetween(labels: readonly PlacedLabel[], width: number) {
  let endBefore = 0

  for (const label of labels) {
    expect(label.start).toBeGreaterThanOrEqual(endBefore)
    endBefore = label.start + label.width
  }

  expect(endBefore).toBeLessThanOrEqual(width)
}

function standsUnderItsSpot() {
  const labels = placeLabels(
    [
      { across: 80, width: 50 },
      { across: 220, width: 60 },
    ],
    300,
  )

  expect(labels).toEqual([
    { start: 55, width: 50 },
    { start: 190, width: 60 },
  ])
}

function movesApartFromItsNeighbours() {
  const labels = placeLabels(
    [
      { across: 240, width: 60 },
      { across: 250, width: 60 },
      { across: 290, width: 60 },
    ],
    300,
  )

  expectRoomBetween(labels, 300)
}

function getsNarrowerWhenThereIsNoRoom() {
  const crowdedSpots = [10, 20, 30, 40, 280, 290].map(
    function toWideSpot(across) {
      return { across, width: 90 }
    },
  )

  expectRoomBetween(placeLabels(crowdedSpots, 300), 300)
}

function showsStarsOnlyInTheDark() {
  expect(pickSkyLight(1).starOpacity).toBe(0)
  expect(pickSkyLight(-0.6).starOpacity).toBe(1)
}

function writesLightOnNightAndDarkOnDay() {
  expect(pickSkyLight(-0.5).ink).toBe('#ffffff')
  expect(pickSkyLight(0.5).ink).not.toBe('#ffffff')
}

describe('the sun', function describeSun() {
  test(
    'meets the horizon exactly at sunrise and sunset',
    meetsTheHorizonAtSunriseAndSunset,
  )
  test('is up by day and down by night', isUpByDayAndDownByNight)
  test(
    'stays up until a sunset after midnight',
    staysUpUntilASunsetAfterMidnight,
  )
  test('is gone before the moon shows', neverShowsWithTheMoon)
  test('stands alone on a mark', standsAloneOnAMark)
  test('stays within one day', staysWithinOneDay)
  test('comes to a pressed spot, also from right to left', comesToAPressedSpot)
  test('follows the finger, also from right to left', followsTheFinger)
  test('follows the keys', followsTheKeys)
  test(
    'turns the arrow keys around from right to left',
    turnsTheArrowKeysAround,
  )
})

describe('the words', function describeWords() {
  test('a minute is written as hours and minutes', writesHoursAndMinutes)
  test('a label with room stands under its spot', standsUnderItsSpot)
  test('close labels move apart and stay inside', movesApartFromItsNeighbours)
  test(
    'labels get narrower when there is no room',
    getsNarrowerWhenThereIsNoRoom,
  )
})

describe('the sky', function describeSky() {
  test('has stars only in the dark', showsStarsOnlyInTheDark)
  test(
    'has light ink by night and dark ink by day',
    writesLightOnNightAndDarkOnDay,
  )
})
