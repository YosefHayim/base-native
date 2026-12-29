import { describe, expect, it } from 'vitest'

import {
  findNextTurn,
  listStretches,
  listTurns,
  readTideHeight,
  readTideMovement,
  readTideScale,
} from './tide-chart-heights'

const SEVEN_HOURS = 420

// Low at 02:00, high at 08:00, low at 14:00, high at 20:00.
const dayOfTides = [
  { minute: 480, height: 4 },
  { minute: 120, height: 1 },
  { minute: 840, height: 0.8 },
  { minute: 1200, height: 4.2 },
]

const stretches = listStretches(dayOfTides, SEVEN_HOURS)

describe('the height of the water', () => {
  it('is exactly what the app says at each of its readings', () => {
    for (const { minute, height } of dayOfTides) {
      expect(readTideHeight(minute, stretches)).toBe(height)
    }
  })

  it('never goes over the high or under the low tide beside it', () => {
    for (let minute = 120; minute <= 480; minute += 10) {
      const height = readTideHeight(minute, stretches)

      expect(height).toBeGreaterThanOrEqual(1)
      expect(height).toBeLessThanOrEqual(4)
    }
  })

  it('is unknown before the first and after the last reading', () => {
    expect(readTideHeight(119, stretches)).toBeNull()
    expect(readTideHeight(1201, stretches)).toBeNull()
  })

  it('is unknown in a gap that could hide a whole tide', () => {
    const withGap = listStretches(
      [
        { minute: 0, height: 2 },
        { minute: 60, height: 3 },
        { minute: 900, height: 1 },
        { minute: 960, height: 2 },
      ],
      SEVEN_HOURS,
    )

    expect(readTideHeight(30, withGap)).not.toBeNull()
    expect(readTideHeight(480, withGap)).toBeNull()
    expect(readTideHeight(930, withGap)).not.toBeNull()
  })

  it('is unknown all day without readings', () => {
    expect(readTideHeight(720, listStretches([], SEVEN_HOURS))).toBeNull()
  })

  it('leaves out a reading that is no number', () => {
    const broken = listStretches(
      [{ minute: 60, height: Number.NaN }],
      SEVEN_HOURS,
    )

    expect(broken).toEqual([])
  })
})

describe('high and low tide', () => {
  it('are the readings where the water turns', () => {
    expect(listTurns(stretches)).toEqual([
      { minute: 480, height: 4, kind: 'high' },
      { minute: 840, height: 0.8, kind: 'low' },
    ])
  })

  it('are also the first and the last reading when the tide table says so', () => {
    const table = dayOfTides.map(function sayTurn(reading) {
      if (reading.height > 2) {
        return { ...reading, turn: 'high' as const }
      }

      return { ...reading, turn: 'low' as const }
    })

    const turns = listTurns(listStretches(table, SEVEN_HOURS))

    expect(turns).toHaveLength(4)
  })

  it('of yesterday and tomorrow draw the curve but are not listed', () => {
    const overMidnight = listStretches(
      [
        { minute: -400, height: 4 },
        { minute: -30, height: 1 },
        { minute: 340, height: 4 },
        { minute: 700, height: 1 },
      ],
      SEVEN_HOURS,
    )

    expect(readTideHeight(0, overMidnight)).not.toBeNull()
    expect(listTurns(overMidnight)).toEqual([
      { minute: 340, height: 4, kind: 'high' },
    ])
  })

  it('counts water that stands still at the top as one high tide', () => {
    const flatTop = listStretches(
      [
        { minute: 0, height: 1 },
        { minute: 60, height: 3 },
        { minute: 120, height: 3 },
        { minute: 180, height: 1 },
      ],
      SEVEN_HOURS,
    )

    expect(listTurns(flatTop)).toEqual([
      { minute: 60, height: 3, kind: 'high' },
    ])
  })
})

describe('the way the water goes', () => {
  it('rises toward high tide and falls after it', () => {
    expect(readTideMovement(300, stretches)).toBe('rising')
    expect(readTideMovement(600, stretches)).toBe('falling')
  })

  it('says until when, but never looks over a gap', () => {
    const withGap = listStretches(
      [
        { minute: 0, height: 1 },
        { minute: 120, height: 3 },
        { minute: 900, height: 2 },
        { minute: 960, height: 1 },
        { minute: 1020, height: 2 },
      ],
      SEVEN_HOURS,
    )

    expect(findNextTurn(300, stretches)?.minute).toBe(480)
    expect(findNextTurn(60, withGap)).toBeUndefined()
    expect(findNextTurn(910, withGap)?.minute).toBe(960)
  })

  it('is not told where the height is unknown', () => {
    expect(readTideMovement(30, stretches)).toBeNull()
  })
})

describe('the scale beside the water', () => {
  it('holds every reading between whole marks', () => {
    const scale = readTideScale(stretches)

    expect(scale.marks).toEqual([0, 1, 2, 3, 4, 5])
  })

  it('goes below zero with the water', () => {
    const { lowest, marks } = readTideScale(
      listStretches(
        [
          { minute: 0, height: -0.4 },
          { minute: 300, height: 1.1 },
        ],
        SEVEN_HOURS,
      ),
    )

    expect(lowest).toBeLessThanOrEqual(-0.4)
    expect(marks).toContain(0)
  })
})
