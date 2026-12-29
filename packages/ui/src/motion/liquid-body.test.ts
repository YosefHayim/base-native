import { describe, expect, test } from 'vitest'

import {
  drawFlatTip,
  drawLiquidBody,
  drawNeck,
  drawRoundTip,
  findNeck,
  findNeckToDrop,
  putAcross,
  readDent,
  stretchDrop,
} from './liquid-body'

const button = { edge: 100, half: 22, corner: 22 }

function givesWayWhereItIsTouched() {
  const atTheTop = readDent({ across: 40, down: 0, press: 1 })
  const atTheBottom = readDent({ across: 40, down: 1, press: 1 })

  expect(atTheTop.across).toBe(40)
  expect(atTheTop.fromTop).toBeGreaterThan(atTheTop.fromBottom)
  expect(atTheBottom.fromBottom).toBeGreaterThan(atTheBottom.fromTop)
  expect(readDent({ across: 40, down: 0, press: 0 }).fromTop).toBe(0)
}

function keepsItsCornersWhole() {
  const box = {
    left: 0,
    right: 120,
    top: 0,
    bottom: 40,
    leftCorner: 14,
    rightCorner: 14,
  }
  const touchedAtTheEdge = readDent({ across: 0, down: 0.5, press: 1 })
  const drawing = drawLiquidBody(box, touchedAtTheEdge)

  // The dent begins where the round corner ends.
  expect(drawing.startsWith('M14 0H14C')).toBe(true)
  expect(drawing).not.toContain('NaN')
}

function isNeverRounderThanItsHalf() {
  const drawing = drawLiquidBody({
    left: 0,
    right: 30,
    top: 0,
    bottom: 30,
    leftCorner: 99,
    rightCorner: 99,
  })

  expect(drawing).toContain('A15 15')
}

function holdsOnUntilItIsTooFar() {
  const near = findNeck({
    near: button,
    farCenter: 126,
    farRadius: 22,
    hollow: 4,
  })
  const far = findNeck({
    near: button,
    farCenter: 140,
    farRadius: 22,
    hollow: 4,
  })

  expect(near).not.toBeNull()
  expect(far).toBeNull()
}

function getsThinnerOnTheWay() {
  function readThickness(farCenter: number) {
    const neck = findNeck({ near: button, farCenter, farRadius: 14, hollow: 8 })

    if (neck == null) {
      return 0
    }

    return Math.abs(neck.farTouch.across)
  }

  expect(readThickness(116)).toBeGreaterThan(readThickness(122))
  expect(readThickness(122)).toBeGreaterThan(readThickness(126))
}

function keepsTheVolumeOfADrop() {
  const resting = stretchDrop({ front: 50, back: 50, radius: 10 })
  const running = stretchDrop({ front: 80, back: 50, radius: 10 })

  expect(resting).toEqual({ start: 40, end: 60, thin: 10 })
  expect(running.end - running.start).toBe(50)
  expect(running.thin).toBeLessThan(10)
}

function followsADropOutOfTheButton() {
  const leaving = stretchDrop({ front: 124, back: 104, radius: 10 })
  const gone = stretchDrop({ front: 150, back: 148, radius: 10 })

  expect(findNeckToDrop({ near: button, drop: leaving, hollow: 6 })).not.toBe(
    null,
  )
  expect(findNeckToDrop({ near: button, drop: gone, hollow: 6 })).toBeNull()
}

function drawsNoPictureOfATinyRest() {
  const putPoint = putAcross(22)
  const tip = { center: 0, radius: 14, toward: 1 } as const

  expect(drawRoundTip({ ...tip, length: 0.1 }, putPoint)).toBe('')
  expect(drawRoundTip({ ...tip, length: 3 }, putPoint)).toContain('Q')
  expect(drawFlatTip(0, putPoint)).toBe('')
}

function closesItsOutline() {
  const neck = findNeck({
    near: button,
    farCenter: 124,
    farRadius: 22,
    hollow: 4,
  })

  if (neck == null) {
    throw new Error('The two bodies are close enough for a neck')
  }

  const drawing = drawNeck(neck, putAcross(22))

  expect(drawing.endsWith('Z')).toBe(true)
  expect(drawing).not.toContain('NaN')
}

describe('a liquid body', function describeLiquidBody() {
  test('gives way most where it is touched', givesWayWhereItIsTouched)
  test('keeps its corners whole at a touch beside them', keepsItsCornersWhole)
  test('is never rounder than half of its size', isNeverRounderThanItsHalf)
  test('holds on to another body until it is too far', holdsOnUntilItIsTooFar)
  test('has a neck that gets thinner on the way', getsThinnerOnTheWay)
  test('keeps the volume of a drop that runs', keepsTheVolumeOfADrop)
  test('holds a drop until it has left', followsADropOutOfTheButton)
  test('draws nothing for a rest nobody sees', drawsNoPictureOfATinyRest)
  test('closes the outline of a neck', closesItsOutline)
})
