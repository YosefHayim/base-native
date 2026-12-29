import { expect, test } from 'vitest'

import { readTurnOfValue, readValueAtTurn } from '../sliders/dial-turn'
import {
  createWheelScale,
  listWheelMarks,
  readRestingValue,
} from './shutter-wheel-turn'

const minutes = createWheelScale({ min: 5, max: 90, step: 5 }, 2)

function readValuesOnWheel(value: number) {
  const marks = listWheelMarks(readTurnOfValue(value, minutes), minutes)

  return marks.map(function readValue(mark) {
    return mark.value
  })
}

test('the chosen value stands under the pointer', () => {
  const marks = listWheelMarks(readTurnOfValue(25, minutes), minutes)
  const markUnderPointer = marks.find(function isUnderPointer(mark) {
    return Math.abs(mark.angle) < 0.01
  })

  expect(markUnderPointer?.value).toBe(25)
})

test('the values around the chosen one are in order, the larger ones to the right', () => {
  const values = readValuesOnWheel(45)

  expect(values).toEqual(values.toSorted((first, second) => first - second))
  expect(values).toContain(40)
  expect(values).toContain(50)
})

test('no value is engraved that nobody can choose', () => {
  expect(Math.min(...readValuesOnWheel(5))).toBe(5)
  expect(Math.max(...readValuesOnWheel(90))).toBe(90)
})

test('a wheel that is let go stops on the nearest value', () => {
  const turn = readTurnOfValue(25, minutes) + 7

  expect(readRestingValue({ turn, speed: 0, scale: minutes })).toBe(25)
})

test('a wheel that gets a push rolls on, and stops on a value', () => {
  const turn = readTurnOfValue(25, minutes)
  const restingValue = readRestingValue({ turn, speed: 0.4, scale: minutes })

  expect(restingValue).toBeGreaterThan(40)
  expect(restingValue % 5).toBe(0)
})

test('even a hard push never rolls past the largest or the smallest value', () => {
  const turn = readTurnOfValue(25, minutes)

  expect(readRestingValue({ turn, speed: 5, scale: minutes })).toBe(90)
  expect(readRestingValue({ turn, speed: -5, scale: minutes })).toBe(5)
})

test('long values get more room, so they never run into each other', () => {
  const range = { min: 100, max: 5000, step: 100 }
  const short = createWheelScale(range, 2)
  const long = createWheelScale(range, 5)

  expect(long.sweep).toBeGreaterThan(short.sweep)
})

test('a wheel with one single value shows that value', () => {
  const single = createWheelScale({ min: 10, max: 10, step: 1 }, 2)

  expect(listWheelMarks(0, single)).toEqual([{ value: 10, angle: 0 }])
  expect(readValueAtTurn(0, single)).toBe(10)
})
