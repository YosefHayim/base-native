import { describe, expect, test } from 'vitest'

import {
  type Flight,
  feelPull,
  findBallPlace,
  goesIntoBin,
  isPulledOut,
  readCrumpleInHand,
  readFlightPose,
} from './toss-bin-flight'

const mouth = { x: 160, y: 300 }
const farAway = { x: 80, y: 60 }

describe('what goes into the bin', () => {
  test('a thing that is dropped over the bin goes in, without any throw', () => {
    const at = { x: 180, y: 290 }

    expect(goesIntoBin({ at, mouth, speed: { x: 0, y: 0 } })).toBe(true)
  })

  test('a thing that is let go somewhere else stays', () => {
    const speed = { x: 0, y: 0.1 }

    expect(goesIntoBin({ at: farAway, mouth, speed })).toBe(false)
  })

  test('a flick towards the bin goes in from far away', () => {
    const speed = { x: 0.4, y: 1.1 }

    expect(goesIntoBin({ at: farAway, mouth, speed })).toBe(true)
  })

  test('a hard throw in another direction misses', () => {
    const speed = { x: -1.5, y: -2 }

    expect(goesIntoBin({ at: farAway, mouth, speed })).toBe(false)
  })

  test('a weak throw does not reach a bin that is far away', () => {
    const at = { x: 160, y: -400 }
    const speed = { x: 0, y: 0.6 }

    expect(goesIntoBin({ at, mouth, speed })).toBe(false)
  })
})

describe('pulling a thing back out', () => {
  test('a ball that is let go above the bin is out', () => {
    expect(isPulledOut({ x: 160, y: 250 }, mouth)).toBe(true)
  })

  test('a ball that is let go inside the bin falls back', () => {
    expect(isPulledOut({ x: 160, y: 320 }, mouth)).toBe(false)
  })

  test('the pile holds the ball back at first, then it slips free without a jump', () => {
    expect(feelPull(20)).toBeLessThan(20)
    expect(feelPull(80) - feelPull(70)).toBe(10)
    expect(feelPull(36.01) - feelPull(36)).toBeLessThan(0.1)
  })

  test('the ball opens the higher it is held, and is flat far above the bin', () => {
    expect(readCrumpleInHand({ x: 160, y: 320 }, mouth)).toBe(1)
    expect(readCrumpleInHand({ x: 160, y: 250 }, mouth)).toBeLessThan(0.6)
    expect(readCrumpleInHand({ x: 160, y: 100 }, mouth)).toBe(0)
  })
})

describe('the flight', () => {
  const throwIn: Flight = {
    from: { x: 80, y: 60, crumple: 0, turn: 4 },
    to: { x: 150, y: 380, crumple: 1, turn: 540 },
    height: 60,
    milliseconds: 600,
    landing: 'bounce',
  }

  test('starts where the finger let go and ends exactly on the pile', () => {
    expect(readFlightPose(throwIn, 0)).toEqual(throwIn.from)
    expect(readFlightPose(throwIn, 1)).toEqual(throwIn.to)
  })

  test('is a ball before it reaches the bin, so it fits through the opening', () => {
    expect(readFlightPose(throwIn, 0.5).crumple).toBe(1)
  })

  test('on the way out it stays a ball until it has left the bin', () => {
    const wayOut: Flight = {
      ...throwIn,
      from: throwIn.to,
      to: throwIn.from,
      landing: 'soft',
    }

    expect(readFlightPose(wayOut, 0.3).crumple).toBe(1)
    expect(readFlightPose(wayOut, 1).crumple).toBeCloseTo(0)
  })
})

test('a very full bin puts every further ball on top of the pile', () => {
  expect(findBallPlace(500)).toEqual(findBallPlace(10))
})
