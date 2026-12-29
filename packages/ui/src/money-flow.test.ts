import { describe, expect, test } from 'vitest'

import {
  describeFlow,
  type FlowEntry,
  type FlowPart,
  pickFirstEntry,
  placeBands,
  readFlowHeight,
  WHOLE_THICKNESS,
  writeBandPath,
} from './money-flow-bands'

const names = {
  leftOver: 'Left over',
  missing: 'Missing',
  others(count: number) {
    return `${count} others`
  },
}

const wages: FlowPart = { name: 'Wages', amount: 3000 }
const rent: FlowPart = { name: 'Rent', amount: 1500 }
const food: FlowPart = { name: 'Food', amount: 750 }

function describeMonth(
  sources: readonly FlowPart[],
  uses: readonly FlowPart[],
  mostBands = 7,
) {
  return describeFlow({ sources, uses, mostBands, names })
}

function listNamesAndAmounts(entries: readonly FlowEntry[]) {
  return entries.map(function writeEntry({ name, amount }) {
    return `${name} ${amount}`
  })
}

function sumThickness(
  entries: readonly FlowEntry[],
  total: number,
  height: number,
): number {
  let sum = 0

  for (const { thickness } of placeBands(entries, { total, height })) {
    sum += thickness
  }

  return sum
}

describe('both sides add up', function describeBalance() {
  test('money that was not spent is shown as left over', function showsRest() {
    const { entriesOut } = describeMonth([wages], [rent, food])

    expect(listNamesAndAmounts(entriesOut)).toEqual([
      'Rent 1500',
      'Food 750',
      'Left over 750',
    ])
  })

  test('more money out than in shows what is missing', function showsGap() {
    const flow = describeMonth([food], [rent])

    expect(listNamesAndAmounts(flow.entriesIn)).toEqual([
      'Food 750',
      'Missing 750',
    ])
    expect(flow.moneyIn).toBe(750)
    expect(flow.moneyOut).toBe(1500)
  })

  test('cents that a computer rounds are no money left over', function ignoresNoise() {
    const flow = describeMonth(
      [
        { name: 'First', amount: 0.1 },
        { name: 'Second', amount: 0.2 },
      ],
      [{ name: 'Fee', amount: 0.3 }],
    )

    expect(flow.entriesIn).toHaveLength(2)
    expect(flow.entriesOut).toHaveLength(1)
  })

  test('what is left over has no more decimals than the amounts', function cleansRest() {
    const { entriesOut } = describeMonth(
      [{ name: 'Tip', amount: 0.3 }],
      [{ name: 'Gum', amount: 0.1 }],
    )

    expect(listNamesAndAmounts(entriesOut)).toEqual([
      'Gum 0.1',
      'Left over 0.2',
    ])
  })

  test('one cent of a very large amount is still left over', function keepsCent() {
    const { entriesOut } = describeMonth(
      [{ name: 'Sales', amount: 48200000000 }],
      [{ name: 'Costs', amount: 48199999999.99 }],
    )

    expect(entriesOut.at(-1)).toMatchObject({ kind: 'balance', amount: 0.01 })
  })

  test('a cost without a number keeps its name, and is never joined', function keepsUnknown() {
    const broken: FlowPart = { name: 'Gym', amount: Number.NaN }
    const flow = describeMonth([wages], [broken, rent, food, wages], 2)

    expect(flow.moneyOut).toBe(5250)
    expect(flow.entriesOut).toMatchObject([
      { name: 'Wages', amount: 3000 },
      { name: '2 others', amount: 2250 },
      { name: 'Gym', kind: 'unknown', amount: 0 },
    ])
  })

  test('one income and nothing spent is all left over', function keepsAll() {
    const { entriesOut } = describeMonth([wages], [])

    expect(listNamesAndAmounts(entriesOut)).toEqual(['Left over 3000'])
  })

  test('without any money there is nothing to draw', function hasNoMoney() {
    const flow = describeMonth([{ name: 'Wages', amount: 0 }], [])

    expect(flow.total).toBe(0)
    expect(flow.entriesOut).toEqual([])
  })
})

describe('amounts below zero', function describeTurned() {
  test('a refunded cost counts as money in', function turnsCost() {
    const refund: FlowPart = { name: 'Tax refund', amount: -500 }
    const flow = describeMonth([wages], [rent, refund])

    expect(listNamesAndAmounts(flow.entriesIn)).toEqual([
      'Wages 3000',
      'Tax refund 500',
    ])
    expect(flow.moneyIn).toBe(3500)
    expect(flow.moneyOut).toBe(1500)
  })

  test('income that was paid back counts as money out', function turnsIncome() {
    const payback: FlowPart = { name: 'Bonus', amount: -200 }
    const flow = describeMonth([wages, payback], [])

    expect(flow.moneyOut).toBe(200)
  })
})

describe('thickness', function describeThickness() {
  test('a band is as thick as its amount', function drawsExactThickness() {
    const flow = describeMonth([wages], [rent, food])
    const height = readFlowHeight(flow)
    const bands = placeBands(flow.entriesOut, { total: flow.total, height })
    const thicknesses = bands.map(function readThickness({ thickness }) {
      return thickness
    })

    expect(thicknesses).toEqual([
      WHOLE_THICKNESS / 2,
      WHOLE_THICKNESS / 4,
      WHOLE_THICKNESS / 4,
    ])
  })

  test('both sides fill the whole, also with a lot of tiny amounts', function fillsWhole() {
    const tinyCosts = Array.from({ length: 40 }, function createCost(_, index) {
      return { name: `Cost ${index}`, amount: 0.37 }
    })

    const flow = describeMonth([wages], [rent, ...tinyCosts])
    const height = readFlowHeight(flow)
    const { total, entriesIn, entriesOut } = flow

    expect(sumThickness(entriesIn, total, height)).toBeCloseTo(WHOLE_THICKNESS)
    expect(sumThickness(entriesOut, total, height)).toBeCloseTo(WHOLE_THICKNESS)
  })

  test('the drawn shape has the thickness of the band at both ends', function drawsBothEnds() {
    const path = writeBandPath({
      nameEdge: 0,
      middleEdge: 100,
      top: 10,
      middleTop: 50,
      thickness: 24,
    })

    expect(path).toBe(
      'M 0 10 C 50 10 50 50 100 50 L 100 74 C 50 74 50 34 0 34 Z',
    )
  })

  test('every name keeps room for a finger, and none lie over each other', function keepsRoom() {
    const crumbs: FlowPart = { name: 'Fee', amount: 1 }
    const flow = describeMonth([wages], [rent, crumbs, food])
    const height = readFlowHeight(flow)
    const bands = placeBands(flow.entriesOut, { total: flow.total, height })

    for (const [index, band] of bands.entries()) {
      const nextBand = bands[index + 1]

      expect(band.slotHeight).toBeGreaterThanOrEqual(44)

      if (nextBand != null) {
        expect(band.slotTop + band.slotHeight).toBeLessThan(nextBand.slotTop)
      }
    }
  })
})

describe('many entries', function describeMany() {
  const costs = [
    { name: 'Gum', amount: 2 },
    { name: 'Rent', amount: 900 },
    { name: 'Pens', amount: 3 },
    { name: 'Food', amount: 400 },
  ]

  test('the smallest become one band, and their names are kept', function joinsSmallest() {
    const { entriesOut } = describeMonth(
      [{ name: 'Wages', amount: 1305 }],
      costs,
      3,
    )

    expect(listNamesAndAmounts(entriesOut)).toEqual([
      'Rent 900',
      'Food 400',
      '2 others 5',
    ])
    expect(entriesOut.at(-1)?.joinedNames).toEqual(['Gum', 'Pens'])
  })
})

describe('what a reader sees first', function describeFirst() {
  test('missing money comes before the largest cost', function picksGap() {
    const entry = pickFirstEntry(describeMonth([food], [rent]))

    expect(entry?.name).toBe('Missing')
  })

  test('the largest cost, when both sides are equal', function picksLargest() {
    const flow = describeMonth([{ name: 'Wages', amount: 2250 }], [food, rent])

    expect(pickFirstEntry(flow)?.name).toBe('Rent')
  })
})
