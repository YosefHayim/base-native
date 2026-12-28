import { describe, expect, test } from 'vitest'

import {
  findArea,
  fitValueSize,
  listDialNumbers,
  placeAreas,
  readDialPoint,
  readRingRoom,
  readValueShare,
} from './gauge-dial'

const range = { min: 0, max: 200 }

const airAreas = [
  { name: 'Poor', upTo: 200 },
  { name: 'Good', upTo: 50 },
  { name: 'Fair', upTo: 100 },
]

describe('the place of a value', function describePlace() {
  test('a value outside the dial stays at its end', function staysInside() {
    expect(readValueShare(-20, range)).toBe(0)
    expect(readValueShare(50, range)).toBe(0.25)
    expect(readValueShare(260, range)).toBe(1)
  })

  test('a dial that starts below zero counts from its start', function countsFromStart() {
    expect(readValueShare(0, { min: -20, max: 20 })).toBe(0.5)
  })

  test('a dial without a length shows its start', function hasNoLength() {
    expect(readValueShare(5, { min: 5, max: 5 })).toBe(0)
  })

  test('half a dial runs from the left over the top to the right', function runsWithTheClock() {
    const dial = { center: { x: 100, y: 100 }, radius: 80 }
    const start = readDialPoint({ ...dial, layout: 'half', share: 0 })
    const middle = readDialPoint({ ...dial, layout: 'half', share: 0.5 })
    const end = readDialPoint({ ...dial, layout: 'half', share: 1 })

    expect(start.x).toBeCloseTo(20)
    expect(start.y).toBeCloseTo(100)
    expect(middle.x).toBeCloseTo(100)
    expect(middle.y).toBeCloseTo(20)
    expect(end.x).toBeCloseTo(180)
  })
})

describe('the written value', function describeWrittenValue() {
  test('a short value keeps its size', function keepsSize() {
    expect(fitValueSize({ words: '82', fontSize: 30, width: 110 })).toBe(30)
  })

  test('a long value gets smaller and never runs over the ring', function shrinks() {
    const words = '84 Mbit/s'
    const fontSize = fitValueSize({ words, fontSize: 30, width: 110 })

    expect(fontSize).toBeLessThan(30)
    expect(words.length * 0.58 * fontSize).toBeLessThanOrEqual(110)
  })

  test('higher up a half dial is less wide', function readsRoom() {
    expect(readRingRoom(50, 0)).toBe(100)
    expect(readRingRoom(50, 30)).toBe(80)
    expect(readRingRoom(50, 60)).toBe(0)
  })
})

describe('the areas', function describeAreas() {
  test('they lie in order, whatever order the app wrote', function sortsAreas() {
    const areas = placeAreas(airAreas, range)
    const names = areas.map(function readName({ name }) {
      return name
    })

    expect(names).toEqual(['Good', 'Fair', 'Poor'])
    expect(areas[1]).toMatchObject({
      from: 50,
      startShare: 0.25,
      endShare: 0.5,
    })
  })

  test('an area that is not on the dial is left out', function dropsArea() {
    const areas = placeAreas(
      [
        { name: 'Frost', upTo: -5 },
        { name: 'Cool', upTo: 20 },
      ],
      { min: 0, max: 40 },
    )

    expect(areas).toHaveLength(1)
    expect(areas[0]?.name).toBe('Cool')
  })

  test('a value on a border belongs to the lower area', function readsBorder() {
    const areas = placeAreas(airAreas, range)

    expect(findArea(50, areas)?.name).toBe('Good')
    expect(findArea(50.1, areas)?.name).toBe('Fair')
  })

  test('a value above the dial belongs to the last area', function readsAbove() {
    const areas = placeAreas(airAreas, range)

    expect(findArea(260, areas)?.name).toBe('Poor')
  })

  test('a value past an area that ends early belongs to none', function readsPast() {
    const areas = placeAreas([{ name: 'Good', upTo: 50 }], range)

    expect(findArea(120, areas)).toBeNull()
  })

  test('every border is written once, between both ends', function listsNumbers() {
    const areas = placeAreas(airAreas, range)

    expect(listDialNumbers(areas, range)).toEqual([0, 50, 100, 200])
    expect(listDialNumbers([], range)).toEqual([0, 200])
  })
})
