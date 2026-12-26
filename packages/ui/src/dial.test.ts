import { describe, expect, test } from 'vitest'

import {
  type DialScale,
  feelTurn,
  keepNearScale,
  keepOnStep,
  listTicks,
  readAngleChange,
  readFingerAngle,
  readTurnAtAngle,
  readTurnOfValue,
  readValueAfterKey,
  readValueAtTurn,
} from './dial-turn'

const heater: DialScale = { min: 5, max: 30, step: 0.5, sweep: 270 }
const ovenTimer: DialScale = { min: 0, max: 60, step: 1, sweep: 360 }
const fan: DialScale = { min: 1, max: 6, step: 1, sweep: 200 }

function measuresTheFingerClockwiseFromTheTop() {
  expect(readFingerAngle(0, -50)).toBe(0)
  expect(readFingerAngle(50, 0)).toBe(90)
  expect(readFingerAngle(-50, 0)).toBe(-90)
}

function keepsTurningThroughTheBottom() {
  expect(readAngleChange(175, -175)).toBe(10)
  expect(readAngleChange(-175, 175)).toBe(-10)
}

function placesTheMiddleValueAtTheTop() {
  expect(readTurnOfValue(17.5, heater)).toBe(135)
  expect(readTurnAtAngle(0, heater.sweep)).toBe(135)
}

function beginsAFullCircleAtTheTop() {
  expect(readTurnAtAngle(0, ovenTimer.sweep)).toBe(0)
  expect(readTurnAtAngle(-90, ovenTimer.sweep)).toBe(270)
}

function sendsAPressInTheOpeningToTheNearestEnd() {
  expect(readTurnAtAngle(150, heater.sweep)).toBe(270)
  expect(readTurnAtAngle(-150, heater.sweep)).toBe(0)
}

function standsOnlyOnSteps() {
  expect(keepOnStep(21.3, heater)).toBe(21.5)
  expect(keepOnStep(0.29, { min: 0, max: 1, step: 0.1, sweep: 270 })).toBe(0.3)
}

function neverLeavesTheScale() {
  expect(readValueAtTurn(-24, heater)).toBe(5)
  expect(readValueAtTurn(294, heater)).toBe(30)
  expect(keepOnStep(10, { min: 0, max: 10, step: 3, sweep: 270 })).toBe(9)
}

function answersAtOnceWhenTurnedBackFromAnEnd() {
  expect(keepNearScale(900, heater.sweep)).toBe(294)
  expect(keepNearScale(-900, heater.sweep)).toBe(-24)
}

function givesWayOnlyALittlePastAnEnd() {
  expect(feelTurn(-20, heater)).toBeCloseTo(-6)
  expect(feelTurn(290, heater)).toBeCloseTo(276)
}

function clingsToAStep() {
  expect(feelTurn(80, fan)).toBeCloseTo(80)
  expect(feelTurn(90, fan)).toBeCloseTo(82.5)
  expect(feelTurn(100, fan)).toBeCloseTo(100)
}

function movesWithTheKeys() {
  function press(key: string) {
    return readValueAfterKey({ key, value: 21.5, scale: heater })
  }

  expect(press('ArrowUp')).toBe(22)
  expect(press('ArrowLeft')).toBe(21)
  expect(press('PageDown')).toBe(19)
  expect(press('Home')).toBe(5)
  expect(press('End')).toBe(30)
  expect(press('Tab')).toBeNull()
}

function drawsOneTickPerStep() {
  expect(listTicks(heater)).toHaveLength(51)
  expect(listTicks(ovenTimer)).toHaveLength(61)
}

function drawsFinerTicksBetweenFewSteps() {
  const ticks = listTicks(fan)
  const stepTicks = ticks.filter(function isOnStep(tick) {
    return tick.isStep
  })

  expect(ticks).toHaveLength(46)
  expect(stepTicks).toHaveLength(6)
}

function sharesTicksBetweenManySteps() {
  const ticks = listTicks({ min: 0, max: 1000, step: 1, sweep: 270 })

  expect(ticks).toHaveLength(61)
  expect(ticks.at(-1)?.turn).toBe(270)
}

describe('dial', function dialRules() {
  test(
    'measures the finger clockwise from the top',
    measuresTheFingerClockwiseFromTheTop,
  )
  test(
    'keeps turning when the finger passes the bottom',
    keepsTurningThroughTheBottom,
  )
  test('places the middle value at the top', placesTheMiddleValueAtTheTop)
  test('begins a full circle at the top', beginsAFullCircleAtTheTop)
  test(
    'sends a press in the opening to the nearest end',
    sendsAPressInTheOpeningToTheNearestEnd,
  )
  test('stands only on steps', standsOnlyOnSteps)
  test('never leaves the scale', neverLeavesTheScale)
  test(
    'answers at once when turned back from an end',
    answersAtOnceWhenTurnedBackFromAnEnd,
  )
  test('gives way only a little past an end', givesWayOnlyALittlePastAnEnd)
  test('clings to a step before it slips on', clingsToAStep)
  test('moves with the keys', movesWithTheKeys)
  test('draws one tick for each step', drawsOneTickPerStep)
  test('draws finer ticks between a few steps', drawsFinerTicksBetweenFewSteps)
  test('shares ticks between very many steps', sharesTicksBetweenManySteps)
})
