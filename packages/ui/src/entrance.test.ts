import { describe, expect, test } from 'vitest'

import {
  type EntrancePreset,
  entrancePresets,
  pickMovement,
  readAmounts,
} from './entrance'

type MovingPreset = Exclude<EntrancePreset, 'none'>

const movingPresets = entrancePresets.filter(function isMoving(preset) {
  return preset != 'none'
})

const RESTING_AMOUNTS = {
  translateX: 0,
  translateY: 0,
  scale: 1,
  scaleY: 1,
  rotate: '0deg',
  rotateX: '0deg',
  rotateY: '0deg',
}

function readFirstAmounts(preset: MovingPreset, isRightToLeft: boolean) {
  const { moves } = pickMovement(preset, false)

  return moves.map(function readFirstAmount(move) {
    return readAmounts(move, isRightToLeft)[0]
  })
}

function fadesWithoutMoving() {
  const fade = pickMovement('fade', false)

  expect(fade.milliseconds).toBe(200)
  expect(fade.moves).toEqual([])
}

function risesEightPixels() {
  const rise = pickMovement('rise', false)

  expect(rise.milliseconds).toBe(200)
  expect(rise.moves).toEqual([{ property: 'translateY', amounts: [8, 0] }])
}

function endsAtRest(preset: MovingPreset) {
  const { moves } = pickMovement(preset, false)

  for (const move of moves) {
    // How far away the eye is changes nothing once the turn is over.
    if (move.property != 'perspective') {
      expect(move.amounts.at(-1)).toBe(RESTING_AMOUNTS[move.property])
    }
  }
}

function hasAnAmountForEveryStop(preset: MovingPreset) {
  const { moves, stops = [0, 1] } = pickMovement(preset, false)

  expect(stops.at(0)).toBe(0)
  expect(stops.at(-1)).toBe(1)

  for (const move of moves) {
    expect(move.amounts).toHaveLength(stops.length)
  }
}

function onlyFadesWithReducedMotion(preset: MovingPreset) {
  const movement = pickMovement(preset, true)

  expect(movement.moves).toEqual([])
  expect(movement.milliseconds).toBe(200)
}

function slidesFromTheReadingSide() {
  expect(readFirstAmounts('slide-start', false)).toEqual([-40])
  expect(readFirstAmounts('slide-start', true)).toEqual([40])
  expect(readFirstAmounts('slide-end', false)).toEqual([40])
  expect(readFirstAmounts('slide-end', true)).toEqual([-40])
}

function dropsTheSameInBothDirections() {
  expect(readFirstAmounts('drop', true)).toEqual([-28])
}

describe('entrance movements', function describeMovements() {
  test('fades without moving', fadesWithoutMoving)
  test('rises eight pixels', risesEightPixels)
  test.each(movingPresets)('%s ends at rest', endsAtRest)
  test.each(movingPresets)(
    '%s has an amount for every stop',
    hasAnAmountForEveryStop,
  )
  test.each(movingPresets)(
    '%s only fades when the person asked for less motion',
    onlyFadesWithReducedMotion,
  )
  test('slides in from the side the language starts', slidesFromTheReadingSide)
  test('drops the same way in both directions', dropsTheSameInBothDirections)
})
