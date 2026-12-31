import { describe, expect, test } from 'vitest'

import {
  describeHeatMoment,
  describeHeatScale,
  listLegendValues,
  mixHeatMoments,
  moveCell,
  placeMark,
  readHeat,
  readLegendPlace,
  stepThroughCells,
} from './heat-map-scale'

const grid = { rowCount: 3, columnCount: 4 }
const middleCell = { row: 1, column: 2 }

function describeScale(
  values: (number | null)[][],
  min?: number,
  max?: number,
) {
  return describeHeatScale({ values, min, max })
}

function drawMark(heat: number) {
  return placeMark({
    heat,
    cellWidth: 20,
    cellHeight: 20,
    center: { x: 10, y: 10 },
  })
}

describe('the scale of the heat', function describeTheScale() {
  test('heat is counted from zero to the highest value', function startsAtZero() {
    const scale = describeScale([[20, 80, null]])

    expect(readHeat(0, scale)).toBe(0)
    expect(readHeat(40, scale)).toBe(0.5)
    expect(readHeat(80, scale)).toBe(1)
  })

  test('with values below zero both sides use the same ruler', function usesOneRuler() {
    const scale = describeScale([[-180, 90]])

    expect(readHeat(-180, scale)).toBe(-1)
    expect(readHeat(90, scale)).toBe(0.5)
    expect(readHeat(0, scale)).toBe(0)
  })

  test('the app can set both ends, and what lies outside stays at them', function keepsEnds() {
    const scale = describeScale([[14, 21, 30]], 16, 26)

    expect(readHeat(14, scale)).toBe(0)
    expect(readHeat(21, scale)).toBe(0.5)
    expect(readHeat(30, scale)).toBe(1)
  })

  test('a very large map has a scale too', function measuresLargeMap() {
    const row = Array.from({ length: 1000 }, function makeValue(_, column) {
      return 999 - column
    })
    const values = Array.from({ length: 300 }, function makeRow() {
      return row
    })

    expect(describeScale(values)).toMatchObject({ lowest: 0, highest: 999 })
  })

  test('nothing but zeros has no heat and one mark in the legend', function staysCold() {
    const scale = describeScale([[0, 0]])

    expect(readHeat(0, scale)).toBe(0)
    expect(listLegendValues(scale)).toEqual([0])
  })

  test('a value stands on the legend where its size is', function placesValue() {
    const scale = describeScale([[-100, 300]])

    expect(readLegendPlace(-100, scale)).toBe(0)
    expect(readLegendPlace(100, scale)).toBe(0.5)
    expect(listLegendValues(scale)).toEqual([-100, 0, 100, 200, 300])
  })
})

describe('the marks', function describeMarks() {
  test('more heat is larger, so nobody needs the color', function growsMark() {
    expect(drawMark(0).width).toBeGreaterThan(0)
    expect(drawMark(0.5).width).toBeGreaterThan(drawMark(0.2).width)
    expect(drawMark(1).width).toBe(18)
    expect(drawMark(-0.5).width).toBe(drawMark(0.5).width)
  })

  test('a missing value is something else than zero', function hidesMissing() {
    const values = [[0, null]]
    const moment = describeHeatMoment(values, describeScale(values))

    expect(moment.strengths).toEqual([1, 0])
  })

  test('new values travel from the old ones', function movesHeat() {
    const scale = describeScale([[0, 100]])
    const from = describeHeatMoment([[0, 100]], scale)
    const to = describeHeatMoment([[100, 50]], scale)

    expect(mixHeatMoments({ from, to, share: 0.5 }).heats).toEqual([0.5, 0.75])
  })
})

describe('reading the cells', function describeReading() {
  test('the arrows walk in both directions and stop at the edge', function walks() {
    const move = { cell: middleCell, grid, isRightToLeft: false }

    expect(moveCell({ ...move, key: 'ArrowRight' })).toEqual({
      row: 1,
      column: 3,
    })
    expect(
      moveCell({ ...move, key: 'ArrowRight', isRightToLeft: true }),
    ).toEqual({ row: 1, column: 1 })
    expect(
      moveCell({ ...move, cell: { row: 2, column: 0 }, key: 'ArrowDown' }),
    ).toEqual({ row: 2, column: 0 })
    expect(moveCell({ ...move, key: 'Tab' })).toBeNull()
  })

  test('a screen reader goes on in the next row', function wrapsRows() {
    expect(stepThroughCells({ row: 0, column: 3 }, 1, grid)).toEqual({
      row: 1,
      column: 0,
    })
    expect(stepThroughCells({ row: 0, column: 0 }, -1, grid)).toEqual({
      row: 0,
      column: 0,
    })
  })
})
