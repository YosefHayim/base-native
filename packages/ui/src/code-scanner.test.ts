import { describe, expect, test } from 'vitest'

import {
  makeRoomAround,
  matchCorners,
  readCodeCorners,
  type ScannerFrame,
  stepFrame,
} from './code-scanner-corners'

const topLeft = { x: 100, y: 100 }
const topRight = { x: 200, y: 100 }
const bottomRight = { x: 200, y: 200 }
const bottomLeft = { x: 100, y: 200 }
const inOrder = [topLeft, topRight, bottomRight, bottomLeft]

function moveFrame(distance: number, armShare: number): ScannerFrame {
  const corners = inOrder.map(function moveAcross(corner) {
    return { x: corner.x + distance, y: corner.y }
  })

  return { corners, armShare }
}

describe('the corners a camera gives', function describeCorners() {
  test('the order of an iPhone and of Android draw the same frame', function samePhones() {
    const fromIphone = readCodeCorners({
      cornerPoints: [bottomLeft, bottomRight, topLeft, topRight],
    })
    const fromAndroid = readCodeCorners({ cornerPoints: inOrder })

    expect(fromIphone).toEqual(inOrder)
    expect(fromAndroid).toEqual(inOrder)
  })

  test('without corners the box around the code is used', function usesBox() {
    const corners = readCodeCorners({
      cornerPoints: [],
      bounds: { origin: topLeft, size: { width: 100, height: 100 } },
    })

    expect(corners).toEqual(inOrder)
  })

  test('without corners and with an empty box there is no place', function hasNoPlace() {
    const corners = readCodeCorners({
      cornerPoints: [],
      bounds: { origin: { x: 0, y: 0 }, size: { width: 0, height: 0 } },
    })

    expect(corners).toBeNull()
  })
})

describe('the frame going to a code', function describeFrame() {
  test('a turned code never makes the frame spin', function staysCalm() {
    const turned = [bottomRight, bottomLeft, topLeft, topRight]

    expect(matchCorners(turned, inOrder)).toEqual(inOrder)
  })

  test('the frame leaves room around the code', function leavesRoom() {
    const [corner] = makeRoomAround(inOrder)

    expect(corner?.x).toBeCloseTo(91.5, 1)
    expect(corner?.y).toBeCloseTo(91.5, 1)
  })

  test('it covers the same way at any number of pictures a second', function isEvenPaced() {
    const shown = moveFrame(0, 0.25)
    const target = moveFrame(50, 0.5)
    const slowPhone = stepFrame({ shown, target, milliseconds: 32 })
    const halfway = stepFrame({ shown, target, milliseconds: 16 })
    const fastPhone = stepFrame({ shown: halfway, target, milliseconds: 16 })

    expect(fastPhone.corners[0]?.x).toBeCloseTo(slowPhone.corners[0]?.x ?? 0, 5)
    expect(fastPhone.armShare).toBeCloseTo(slowPhone.armShare, 5)
  })

  test('it stops exactly on the code', function stopsOnCode() {
    const target = moveFrame(50, 0.5)
    const shown = moveFrame(49.8, 0.499)

    expect(stepFrame({ shown, target, milliseconds: 16 })).toBe(target)
  })

  test('it does not stop before the brackets have met', function closesFully() {
    const target = moveFrame(50, 0.5)
    const shown = moveFrame(50, 0.3)

    expect(stepFrame({ shown, target, milliseconds: 16 })).not.toBe(target)
  })
})
