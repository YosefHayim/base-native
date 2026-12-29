import { describe, expect, test } from 'vitest'

import {
  isTooClose,
  placeOnSignature,
  writeSignatureSvg,
  writeStrokePath,
} from './signature-pad'

function keepsTheSamePlaceOnEveryScreen() {
  const onPhone = placeOnSignature(
    { x: 150, y: 60 },
    { width: 300, height: 120 },
  )
  const onComputer = placeOnSignature(
    { x: 450, y: 180 },
    { width: 900, height: 360 },
  )

  expect(onPhone).toEqual({ x: 300, y: 120 })
  expect(onComputer).toEqual(onPhone)
}

function leavesOutPointsOnTopOfEachOther() {
  expect(isTooClose({ x: 10, y: 10 }, { x: 11, y: 10 })).toBe(true)
  expect(isTooClose({ x: 10, y: 10 }, { x: 13, y: 14 })).toBe(false)
}

function bendsBetweenThePoints() {
  const path = writeStrokePath([
    { x: 0, y: 0 },
    { x: 10, y: 20 },
    { x: 30, y: 20 },
    { x: 40, y: 0 },
  ])

  expect(path).toBe('M0 0 Q10 20 20 20 Q30 20 35 10 L40 0')
}

function drawsATapAsADot() {
  expect(writeStrokePath([{ x: 12, y: 8 }])).toBe('M12 8 l0.1 0')
}

function describeSignatureLine() {
  test(
    'a signature keeps its place on every screen',
    keepsTheSamePlaceOnEveryScreen,
  )
  test(
    'leaves out points on top of each other',
    leavesOutPointsOnTopOfEachOther,
  )
  test('bends between the points', bendsBetweenThePoints)
  test('draws a tap as a dot', drawsATapAsADot)
}

describe('signature line', describeSignatureLine)

function writesEveryStroke() {
  const picture = writeSignatureSvg([
    [
      { x: 0, y: 0 },
      { x: 50, y: 50 },
    ],
    [{ x: 90, y: 20 }],
  ])

  expect(picture).toBe(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240"><path d="M0 0 L50 50 M90 20 l0.1 0" fill="none" stroke="black" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  )
}

function usesTheAskedInk() {
  const picture = writeSignatureSvg([[{ x: 1, y: 1 }]], 'navy')

  expect(picture).toContain('stroke="navy"')
}

describe('signature as a picture', function describeSignaturePicture() {
  test('holds every stroke', writesEveryStroke)
  test('uses the asked ink', usesTheAskedInk)
})
