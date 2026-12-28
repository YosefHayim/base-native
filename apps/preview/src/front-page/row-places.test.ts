import { expect, test } from 'vitest'

import {
  countRounds,
  findMiddleShift,
  findPartLeft,
  HIDDEN_LENGTH,
  listNearColumns,
} from './row-places'

const rowLength = 4000
const windowWidth = 1440
const parts = [
  { start: 0, width: 300 },
  { start: 340, width: 236 },
  { start: 1900, width: 300 },
  { start: 3700, width: 260 },
]

test('a part that leaves the row on one side comes back on the other', function comesBack() {
  const [firstPart] = parts

  if (firstPart == null) {
    throw new Error('The row has no parts.')
  }

  const gone = { rowLength, shift: -HIDDEN_LENGTH - 1 }

  expect(findPartLeft(firstPart, gone)).toBe(rowLength - HIDDEN_LENGTH - 1)
})

test('the row never runs out, however far it moved', function neverRunsOut() {
  for (const shift of [-90_000, -3999, 0, 3999, 90_000]) {
    for (const part of parts) {
      const left = findPartLeft(part, { rowLength, shift })

      expect(left).toBeGreaterThanOrEqual(-HIDDEN_LENGTH)
      expect(left).toBeLessThan(rowLength - HIDDEN_LENGTH)
    }
  }
})

test('the parts stand there as often as a very wide window needs', function fillsAnyWindow() {
  expect(countRounds(rowLength, 1440)).toBe(1)
  expect(countRounds(rowLength, 3840)).toBe(2)

  for (const width of [390, 2560, 3440, 5120, 7680]) {
    const filledTo = countRounds(rowLength, width) * rowLength - HIDDEN_LENGTH

    expect(filledTo).toBeGreaterThanOrEqual(width)
  }
})

test('a part that is brought to the middle stands in the middle', function standsInTheMiddle() {
  for (const part of parts) {
    const row = { rowLength, shift: -1234 }
    const shift = findMiddleShift(part, row, windowWidth)
    const left = findPartLeft(part, { rowLength, shift })

    expect(left + part.width / 2).toBeCloseTo(windowWidth / 2)
  }
})

test('every part is alive before any of it can be seen', function wakesInTime() {
  for (let shift = -2 * rowLength; shift < 2 * rowLength; shift += 7) {
    const row = { rowLength, shift }
    const nearColumns = listNearColumns(parts, row, windowWidth)

    for (const [position, part] of parts.entries()) {
      const left = findPartLeft(part, row)
      const isSeen = left < windowWidth && left + part.width > 0

      if (isSeen) {
        expect(nearColumns).toContain(position)
      }
    }
  }
})

test('a part far outside the window rests', function restsFarAway() {
  const row = { rowLength, shift: -200 }

  expect(listNearColumns(parts, row, windowWidth)).toEqual([0, 1])
})
