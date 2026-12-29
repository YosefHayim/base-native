import { describe, expect, test } from 'vitest'

import {
  describeBarScale,
  placeBar,
  placeRows,
  type RankedListRow,
} from './ranked-list-rules'

const mugs: RankedListRow[] = [
  { name: 'Plain', amount: 50 },
  { name: 'Blue', amount: 200 },
  { name: 'Striped', amount: 100 },
  { name: 'Green', amount: 100 },
]

function listPlaces(rows: readonly RankedListRow[]) {
  return placeRows(rows).map(function writePlace({ place, name }) {
    return `${place} ${name}`
  })
}

function listBars(rows: readonly RankedListRow[]) {
  const scale = describeBarScale(rows)

  return rows.map(function readBar({ amount }) {
    return placeBar(amount, scale)
  })
}

describe('places', function describePlaces() {
  test('equal amounts share a place, and the next place is skipped', function sharesPlace() {
    expect(listPlaces(mugs)).toEqual([
      '1 Blue',
      '2 Striped',
      '2 Green',
      '4 Plain',
    ])
  })

  test('the rows of the app keep their order', function leavesRowsAlone() {
    const [firstMug] = mugs

    placeRows(mugs)

    expect(mugs[0]).toBe(firstMug)
  })

  test('a row without a number stands last, without a place', function ranksUnknown() {
    const [desk, lamp, chair] = placeRows([
      { name: 'Chair', amount: Number.NaN },
      { name: 'Desk', amount: 30 },
      { name: 'Lamp', amount: 10 },
    ])

    expect(desk).toMatchObject({ place: 1, share: 0.75, ahead: 20 })
    expect(lamp).toMatchObject({ place: 2, share: 0.25, behind: 20 })
    expect(chair).toMatchObject({
      name: 'Chair',
      place: null,
      share: null,
      behind: null,
      ahead: null,
    })
  })

  test('a loss is ranked below nothing', function ranksLoss() {
    const places = listPlaces([
      { name: 'Lamp', amount: -40 },
      { name: 'Chair', amount: 0 },
      { name: 'Desk', amount: 10 },
    ])

    expect(places).toEqual(['1 Desk', '2 Chair', '3 Lamp'])
  })
})

describe('details', function describeDetails() {
  test('says how far a row is behind the next one with more', function readsDistance() {
    const [blue, striped, green, plain] = placeRows(mugs)

    expect(blue).toMatchObject({ behind: null, ahead: 100 })
    expect(striped).toMatchObject({ behind: 100, ahead: null })
    // Its equal is not ahead of it.
    expect(green).toMatchObject({ behind: 100, ahead: null })
    expect(plain).toMatchObject({ behind: 50, ahead: null })
  })

  test('a distance has no more decimals than the amounts', function cleansDistance() {
    const [first, second] = placeRows([
      { name: 'Desk', amount: 0.3 },
      { name: 'Lamp', amount: 0.1 },
    ])

    expect(first?.ahead).toBe(0.2)
    expect(second?.behind).toBe(0.2)
  })

  test('the shares of all rows add up to the whole', function readsShare() {
    const [blue, striped, green, plain] = placeRows(mugs)

    expect(blue?.share).toBeCloseTo(200 / 450)
    expect(striped?.share).toBe(green?.share)
    expect(plain?.share).toBeCloseTo(50 / 450)
  })

  test('profits and losses have no share of a whole', function hasNoShare() {
    const [profit] = placeRows([
      { name: 'Desk', amount: 10 },
      { name: 'Lamp', amount: -40 },
    ])

    expect(profit?.share).toBeNull()
  })
})

describe('bars', function describeBars() {
  test('a bar is as long as its amount, measured from zero', function drawsExactLength() {
    expect(listBars(mugs)).toEqual([
      { start: 0, length: 0.25 },
      { start: 0, length: 1 },
      { start: 0, length: 0.5 },
      { start: 0, length: 0.5 },
    ])
  })

  test('a loss reaches to the other side of zero, on the same scale', function drawsLoss() {
    const bars = listBars([
      { name: 'Desk', amount: 300 },
      { name: 'Lamp', amount: -100 },
    ])

    expect(bars).toEqual([
      { start: 0.25, length: 0.75 },
      { start: 0, length: 0.25 },
    ])
  })

  test('losses alone end at zero, the largest one is the longest', function drawsOnlyLosses() {
    const bars = listBars([
      { name: 'Desk', amount: -50 },
      { name: 'Lamp', amount: -200 },
    ])

    expect(bars).toEqual([
      { start: 0.75, length: 0.25 },
      { start: 0, length: 1 },
    ])
  })

  test('one row without a number leaves the other bars as they are', function skipsUnknown() {
    const bars = listBars([
      { name: 'Desk', amount: 300 },
      { name: 'Chair', amount: Number.NaN },
      { name: 'Lamp', amount: 150 },
    ])

    expect(bars).toEqual([
      { start: 0, length: 1 },
      { start: 0, length: 0 },
      { start: 0, length: 0.5 },
    ])
  })

  test('zeros alone have no bar', function drawsNothing() {
    expect(listBars([{ name: 'Desk', amount: 0 }])).toEqual([
      { start: 0, length: 0 },
    ])
  })
})
