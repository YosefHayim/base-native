import { describe, expect, test } from 'vitest'

import type { PlotSize } from './chart-scale'
import {
  describeWaterfallMoment,
  listWaterfallRows,
  placeWaterfallBar,
  readChangeSinceStart,
  type WaterfallStep,
  writeSignedAmount,
} from './waterfall-chart-steps'

const start = { name: 'January', amount: 400 }
const steps: readonly WaterfallStep[] = [
  { name: 'Sales', change: 600 },
  { name: 'Rent', change: -1200 },
  { name: 'So far', total: true },
  { name: 'Loan', change: 500 },
]
const rows = listWaterfallRows({ start, steps, endName: 'End' })

// The scale is as wide as its range, so one unit is one point.
function measureBar(row: number) {
  const moment = describeWaterfallMoment(rows)
  const size: PlotSize = {
    width: moment.peak - moment.floor,
    height: 100,
    pad: 0,
    floor: moment.floor,
    peak: moment.peak,
  }
  const { x, width } = placeWaterfallBar(moment, size, {
    row,
    rowCount: rows.length,
    rowHeight: 40,
    barHeight: 20,
  })

  return { x, width }
}

function writeEuros(amount: number) {
  return `€${amount}`
}

describe('the balance', function describeBalance() {
  test('every step goes on where the one before ended', function run() {
    const [january, sales, rent, soFar, loan, end] = rows

    expect(january).toMatchObject({ from: 0, to: 400 })
    expect(sales).toMatchObject({ kind: 'rise', from: 400, to: 1000 })
    expect(rent).toMatchObject({ kind: 'fall', from: 1000, to: -200 })
    expect(soFar).toMatchObject({ kind: 'total', from: 0, to: -200 })
    expect(loan).toMatchObject({ from: -200, to: 300 })
    expect(end).toMatchObject({ name: 'End', from: 0, to: 300 })
  })

  test('starts at zero when nothing was there before', function run() {
    const firstRows = listWaterfallRows({
      start: undefined,
      steps: [{ name: 'First sale', change: 20 }],
      endName: 'End',
    })

    expect(firstRows[0]).toMatchObject({ name: 'First sale', from: 0, to: 20 })
    expect(firstRows).toHaveLength(2)
  })

  test('cents that cancel each other out end at exactly zero', function run() {
    const cents = listWaterfallRows({
      start: undefined,
      steps: [
        { name: 'In', change: 0.1 },
        { name: 'In again', change: 0.2 },
        { name: 'Out', change: -0.3 },
      ],
      endName: 'End',
    })

    expect(cents.at(-1)?.to).toBe(0)
  })

  test('ends at exactly zero, however large the first step was', function run() {
    const account = { name: 'January', amount: 1234.56 }
    const emptied = listWaterfallRows({
      start: account,
      steps: [
        { name: 'Rent', change: -1234.46 },
        { name: 'Fee', change: -0.1 },
      ],
      endName: 'End',
    })

    expect(emptied.at(-1)?.to).toBe(0)
    expect(readChangeSinceStart(emptied, 3, account)).toBe(-1234.56)
  })

  test('large amounts keep every digit', function run() {
    const largeRows = listWaterfallRows({
      start: { name: 'January', amount: 1234567890123 },
      steps: [{ name: 'Fee', change: 0.55 }],
      endName: 'End',
    })

    expect(largeRows.at(-1)?.to).toBe(1234567890123.55)
  })

  test('a step without a number keeps its name, and the others stay right', function run() {
    const [first, unknown, last] = listWaterfallRows({
      start: undefined,
      steps: [
        { name: 'Sales', change: 600 },
        { name: 'Rent', change: Number.NaN },
      ],
      endName: 'End',
    })

    expect(first).toMatchObject({ isKnown: true, to: 600 })
    expect(unknown).toMatchObject({ name: 'Rent', isKnown: false, to: 600 })
    expect(last).toMatchObject({ isKnown: true, to: 600 })
  })

  test('without a first balance nobody knows how far it is from it', function run() {
    const unknownStart = { name: 'January', amount: Number.NaN }
    const unknownRows = listWaterfallRows({
      start: unknownStart,
      steps: [{ name: 'Sales', change: 600 }],
      endName: 'End',
    })

    expect(unknownRows[0]).toMatchObject({ isKnown: false, to: 0 })
    expect(readChangeSinceStart(unknownRows, 2, unknownStart)).toBeNaN()
  })

  test('says how far it is from where it began', function run() {
    expect(readChangeSinceStart(rows, 3, start)).toBe(-600)
    expect(readChangeSinceStart(rows, 5, start)).toBe(-100)
  })
})

describe('the length of a bar', function describeBars() {
  test('is exactly the change, also across zero', function run() {
    expect(measureBar(1)).toEqual({ x: 600, width: 600 })
    expect(measureBar(2)).toEqual({ x: 0, width: 1200 })
  })

  test('a balance below zero lies on the other side of zero', function run() {
    expect(measureBar(3)).toEqual({ x: 0, width: 200 })
    expect(measureBar(5)).toEqual({ x: 200, width: 300 })
  })

  test('a balance that is always zero still has a scale', function run() {
    const nothing = listWaterfallRows({
      start: undefined,
      steps: [{ name: 'Nothing', change: 0 }],
      endName: 'End',
    })

    expect(describeWaterfallMoment(nothing)).toMatchObject({
      floor: 0,
      peak: 1,
    })
  })
})

describe('amounts in words', function describeWords() {
  test('the sign says rise or fall', function run() {
    expect(writeSignedAmount(600, writeEuros)).toBe('+€600')
    expect(writeSignedAmount(-1200, writeEuros)).toBe('-€1200')
    expect(writeSignedAmount(0, writeEuros)).toBe('€0')
  })
})
