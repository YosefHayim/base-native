import { describe, expect, test } from 'vitest'

import {
  formatDuration,
  type MapStop,
  measureTotalMinutes,
  orderStops,
  pickSheetEnd,
  planStops,
} from './map-stops-times'
import { englishMapStopsWords } from './map-stops-words'

const bakery: MapStop = { id: 'bakery', label: 'Bakery', stay: 20 }
const museum: MapStop = {
  id: 'museum',
  label: 'Museum',
  stay: 90,
  closes: 630,
}
const garden: MapStop = { id: 'garden', label: 'Garden' }

function readTravelMinutes(from: MapStop, to: MapStop) {
  if (from.id == 'bakery' && to.id == 'museum') {
    return 10
  }

  return 25
}

function planFromTen(stops: MapStop[]) {
  return planStops({ stops, startsAt: 600, readTravelMinutes })
}

describe('the times of the stops', function describeTimes() {
  test('a stop is reached after the stay before it and the way there', function addsUp() {
    const arrivals = planFromTen([bakery, museum, garden]).map(
      function readArrival(planned) {
        return planned.arrives
      },
    )

    expect(arrivals).toEqual([600, 630, 745])
  })

  test('another order gives other times', function followsOrder() {
    const [, second] = planFromTen([bakery, garden, museum])

    expect(second?.arrives).toBe(645)
  })

  test('reaching a stop as it closes is too late, a minute before is not', function knowsClosing() {
    const [, atClosing] = planFromTen([bakery, museum])
    const [, justBefore] = planFromTen([{ ...bakery, stay: 19 }, museum])

    expect(atClosing?.isTooLate).toBe(true)
    expect(justBefore?.isTooLate).toBe(false)
  })

  test('the whole way ends when the last stop is left', function measuresWhole() {
    expect(measureTotalMinutes(planFromTen([bakery, museum]))).toBe(120)
    expect(measureTotalMinutes([])).toBe(0)
  })

  test('durations are written the short way', function writesDurations() {
    expect(formatDuration(45, englishMapStopsWords)).toBe('45 min')
    expect(formatDuration(120, englishMapStopsWords)).toBe('2 h')
    expect(formatDuration(135, englishMapStopsWords)).toBe('2 h 15 min')
  })
})

describe('letting go of the sheet', function describeSheet() {
  const places = { openShift: 0, closedShift: 200 }

  test('a press opens a closed sheet and closes an open one', function toggles() {
    const press = { ...places, movedDown: 2, shift: 0 }

    expect(pickSheetEnd({ ...press, open: false })).toBe(true)
    expect(pickSheetEnd({ ...press, open: true })).toBe(false)
  })

  test('a quarter of the way is enough, less goes back', function needsQuarter() {
    const pullUp = { ...places, open: false }
    const pullDown = { ...places, open: true }

    expect(pickSheetEnd({ ...pullUp, movedDown: -60, shift: 140 })).toBe(true)
    expect(pickSheetEnd({ ...pullUp, movedDown: -30, shift: 170 })).toBe(false)
    expect(pickSheetEnd({ ...pullDown, movedDown: 60, shift: 60 })).toBe(false)
    expect(pickSheetEnd({ ...pullDown, movedDown: 30, shift: 30 })).toBe(true)
  })
})

describe('the order while a stop is carried', function describeCarriedOrder() {
  test('the map follows the carried order', function followsCarried() {
    expect(orderStops([bakery, museum], ['museum', 'bakery'])).toEqual([
      museum,
      bakery,
    ])
  })

  test('stops the app has changed meanwhile win over the carried order', function appWins() {
    const stops = [bakery, garden]

    expect(orderStops(stops, ['museum', 'bakery'])).toBe(stops)
    expect(orderStops(stops, ['bakery'])).toBe(stops)
  })
})
