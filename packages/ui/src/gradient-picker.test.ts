import { describe, expect, test } from 'vitest'

import {
  createBeadAt,
  findWidestGap,
  type Gradient,
  type GradientBead,
  layThread,
  moveBead,
  readBeadTurn,
  readColorAt,
  readThreadPoint,
  readTurn,
  removeBead,
  writeCssGradient,
} from './gradient-picker-beads'

const black: GradientBead = { id: 'bead-1', color: '#000000', place: 0 }
const white: GradientBead = { id: 'bead-2', color: '#ffffff', place: 1 }
const red: GradientBead = { id: 'bead-3', color: '#ff0000', place: 0.2 }
const across: Gradient = {
  shape: 'straight',
  angle: 90,
  beads: [black, white],
}
const box = { width: 200, height: 100 }

describe('adding a bead', function describeAdding() {
  test('it takes the color that is already there', function takesColor() {
    const bead = createBeadAt([black, white], 0.5)

    expect(bead.color).toBe('#808080')
    expect(bead.place).toBe(0.5)
  })

  test('its name is free, also after others were removed', function hasFreeId() {
    expect(createBeadAt([black, white], 0.5).id).toBe('bead-3')
    expect(createBeadAt([black, red], 0.5).id).toBe('bead-4')
  })

  test('without a finger it goes into the widest gap', function fillsGap() {
    expect(findWidestGap([black, white, red])).toBeCloseTo(0.6)
  })

  test('outside of the beads the nearest color goes on', function goesOn() {
    const beads = [{ ...black, place: 0.3 }, white]

    expect(readColorAt(beads, 0.1)).toBe('#000000')
  })

  test('two beads on one spot are no problem', function sharesSpot() {
    const beads = [black, { ...red, place: 0 }, white]

    expect(readColorAt(beads, 0)).toBe('#ff0000')
  })
})

describe('moving and removing', function describeMoving() {
  test('a bead stops at the ends of the thread', function stopsAtEnds() {
    const [moved] = moveBead([black, white], 'bead-1', 1.4)

    expect(moved?.place).toBe(1)
  })

  test('two beads always stay', function keepsTwo() {
    expect(removeBead([black, red, white], 'bead-3')).toEqual([black, white])
    expect(removeBead([black, white], 'bead-1')).toEqual([black, white])
  })
})

describe('the thread', function describeThread() {
  test('a finger is counted along the thread and beside it', function readsFinger() {
    const thread = layThread(across, 0.8)
    const point = readThreadPoint({ finger: { x: 60, y: 70 }, thread, box })

    expect(point.place).toBe(0.25)
    expect(point.beside).toBeCloseTo(20)
  })

  test('a slanted thread runs from corner to corner', function isSlanted() {
    const thread = layThread({ ...across, angle: 135 }, 1)

    expect(thread).toEqual({ start: { x: 0, y: 0 }, end: { x: 1, y: 1 } })
  })

  test('a round one starts in the middle', function startsInside() {
    const thread = layThread({ ...across, shape: 'round' }, 1)

    expect(thread).toEqual({ start: { x: 0.5, y: 0.5 }, end: { x: 1, y: 0.5 } })
  })

  test('a bead lies across it', function liesAcross() {
    const upright = layThread({ ...across, angle: 180 }, 1)
    const slanted = layThread({ ...across, angle: 135 }, 1)

    expect(readBeadTurn(layThread(across, 1), 2)).toBe(90)
    expect(readBeadTurn(upright, 2)).toBe(180)
    expect(readBeadTurn(slanted, 1)).toBe(135)
  })

  test('after a whole turn it points up again', function turnsAround() {
    expect(readTurn(360)).toBe(0)
    expect(readTurn(-45)).toBe(315)
  })
})

describe('the gradient for a web page', function describeCss() {
  test('beads are written in the order of the thread', function sortsBeads() {
    const beads = [white, red, black]

    expect(writeCssGradient({ ...across, beads })).toBe(
      'linear-gradient(to right, #000000 0%, #ff0000 20%, #ffffff 100%)',
    )
  })

  test('a slanted one names the corner it goes to', function namesCorner() {
    const css = writeCssGradient({ ...across, angle: 225 })

    expect(css).toContain('linear-gradient(to bottom left,')
  })

  test('a round one ends at the nearest side', function endsAtSide() {
    expect(writeCssGradient({ ...across, shape: 'round' })).toBe(
      'radial-gradient(closest-side, #000000 0%, #ffffff 100%)',
    )
  })
})
