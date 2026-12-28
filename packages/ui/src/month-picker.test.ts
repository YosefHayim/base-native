import { describe, expect, test } from 'vitest'

import {
  countMonths,
  isInReach,
  pickNextSpan,
  readPointedSpan,
  readSpanPlace,
} from './month-picker-rules'
import { readDayKey } from './week-strip-days'

const march = new Date(2027, 2, 14)
const may = new Date(2027, 4, 1)

function writeSpan({ from, to }: { from: Date | null; to: Date | null }) {
  return [from, to].map(function writeEdge(edge) {
    if (edge == null) {
      return 'open'
    }

    return readDayKey(edge)
  })
}

describe('a span of months', function describeSpan() {
  test('runs from a first day to a last day', function holdsWholeMonths() {
    const start = pickNextSpan(null, march)

    expect(writeSpan(start)).toEqual(['2027-03-01', 'open'])
    expect(writeSpan(pickNextSpan(start, may))).toEqual([
      '2027-03-01',
      '2027-05-31',
    ])
  })

  test('can be chosen from its end', function choosesBackwards() {
    const start = pickNextSpan(null, may)
    const leapFebruary = new Date(2028, 1, 1)

    expect(writeSpan(pickNextSpan(start, march))).toEqual([
      '2027-03-01',
      '2027-05-31',
    ])
    expect(
      writeSpan(pickNextSpan(pickNextSpan(null, leapFebruary), march)),
    ).toEqual(['2027-03-01', '2028-02-29'])
  })

  test('can be one month, pressed twice', function choosesOneMonth() {
    const oneMonth = pickNextSpan(pickNextSpan(null, march), march)

    expect(writeSpan(oneMonth)).toEqual(['2027-03-01', '2027-03-31'])
    expect(readSpanPlace(march, oneMonth)).toBe('alone')
  })

  test('starts again after both ends are chosen', function startsAgain() {
    const span = { from: march, to: may }

    expect(writeSpan(pickNextSpan(span, new Date(2027, 7, 1)))).toEqual([
      '2027-08-01',
      'open',
    ])
  })

  test('counts both of its months, also over New Year', function countsMonths() {
    expect(countMonths({ from: march, to: may })).toBe(3)
    expect(
      countMonths({ from: new Date(2026, 10, 1), to: new Date(2027, 1, 28) }),
    ).toBe(4)
  })
})

describe('while the end is still open', function describeOpenEnd() {
  const span = { from: may, to: null }

  test('the span reaches to the month under the mouse', function previews() {
    const pointed = readPointedSpan({ span, pointedMonth: march })

    expect(readSpanPlace(march, pointed)).toBe('start')
    expect(readSpanPlace(new Date(2027, 3, 1), pointed)).toBe('middle')
    expect(readSpanPlace(may, pointed)).toBe('end')
    expect(readSpanPlace(new Date(2027, 5, 1), pointed)).toBe('outside')
  })

  test('a finished span ignores the mouse', function staysFinished() {
    const finished = { from: march, to: may }
    const pointedMonth = new Date(2027, 9, 1)

    expect(readPointedSpan({ span: finished, pointedMonth })).toBe(finished)
  })

  test('months beyond the longest span are out of reach', function limitsLength() {
    function isReached(month: Date) {
      return isInReach({ month, span, mostMonths: 3 })
    }

    expect(isReached(new Date(2027, 6, 1))).toBe(true)
    expect(isReached(new Date(2027, 7, 1))).toBe(false)
    expect(isReached(march)).toBe(true)
    expect(isReached(new Date(2027, 1, 1))).toBe(false)
  })

  test('a finished span lets every month start a new one', function reachesAll() {
    const finished = { from: march, to: may }
    const month = new Date(2029, 1, 1)

    expect(isInReach({ month, span: finished, mostMonths: 3 })).toBe(true)
  })
})
