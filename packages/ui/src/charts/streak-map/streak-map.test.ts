import { describe, expect, it } from 'vitest'
import { readDayKey } from '../dates-and-times/week-strip-days'
import {
  listMapWeeks,
  listMonthStarts,
  pickStep,
  readDayUnderFinger,
  spreadLevels,
} from './streak-map-weeks'

const range = {
  from: new Date(2027, 0, 6),
  to: new Date(2027, 2, 9),
  weekStartsOn: 1,
}

describe('streak map weeks', function describeStreakMapWeeks() {
  it('leaves days outside the range empty', function leavesEmpty() {
    const weeks = listMapWeeks(range)

    expect(weeks).toHaveLength(10)
    expect(weeks[0]?.days[1]).toBeNull()
    expect(weeks[0]?.days[2]?.getDate()).toBe(6)
    expect(weeks[9]?.days[1]?.getDate()).toBe(9)
    expect(weeks[9]?.days[2]).toBeNull()
  })

  it('gives zero its own step and caps at the fifth', function givesSteps() {
    const levels = [10, 20, 30, 40]

    expect(pickStep(0, levels)).toBe(0)
    expect(pickStep(1, levels)).toBe(1)
    expect(pickStep(10, levels)).toBe(2)
    expect(pickStep(500, levels)).toBe(5)
  })

  it('spreads the steps up to the largest day', function spreadsSteps() {
    const levels = spreadLevels([3, 50, 12])

    expect(levels).toEqual([11, 21, 31, 41])
    expect(pickStep(50, levels)).toBe(5)
  })

  it('reads the day under a sliding finger inside its week', function readsDay() {
    const wednesday = { startDay: new Date(2027, 2, 10), startRow: 2 }

    const twoWeeksOn = readDayUnderFinger({
      ...wednesday,
      columnsOn: 2,
      rowsOn: -1,
    })
    const farBelow = readDayUnderFinger({
      ...wednesday,
      columnsOn: 0,
      rowsOn: 9,
    })

    expect(readDayKey(twoWeeksOn)).toBe('2027-03-23')
    expect(readDayKey(farBelow)).toBe('2027-03-14')
  })

  it('names months without two names colliding', function namesMonths() {
    const weeks = listMapWeeks({ ...range, from: new Date(2027, 0, 28) })
    const columns = [...listMonthStarts(weeks).keys()]

    expect(columns).toEqual([1, 5])
  })
})
