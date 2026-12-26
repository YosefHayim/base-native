import { describe, expect, test } from 'vitest'

import {
  readKeyedPrice,
  readPlace,
  readPriceAtPlace,
  snapPrice,
  writeGap,
} from './price-tug-prices'
import {
  createRestingPose,
  isAtRest,
  movePose,
  needsNextFrame,
  type RopePose,
  resistPull,
  shapeRope,
} from './price-tug-rope'

const bike = { yourPrice: 340, theirPrice: 420, step: 5 }
const sale = { yourPrice: 420, theirPrice: 340, step: 5 }

function writeEuros(price: number) {
  return `€${price}`
}

describe('the price on the rope', function describePrices() {
  test('halfway along the rope is halfway between the prices', function findsMiddle() {
    expect(readPriceAtPlace({ ...bike, place: 0.5 })).toBe(380)
    expect(readPlace({ ...bike, price: 380 })).toBe(0.5)
  })

  test('your price is at the start, also when you ask for more', function startsWithYours() {
    expect(readPriceAtPlace({ ...sale, place: 0 })).toBe(420)
    expect(readPriceAtPlace({ ...sale, place: 1 })).toBe(340)
  })

  test('a price lands on the nearest step', function landsOnStep() {
    expect(snapPrice({ ...bike, price: 383 })).toBe(385)
    expect(snapPrice({ ...bike, price: 382 })).toBe(380)
  })

  test('steps of cents stay whole cents', function keepsCents() {
    const rate = { yourPrice: 0, theirPrice: 1, step: 0.1 }

    expect(snapPrice({ ...rate, price: 0.31 })).toBe(0.3)
  })

  test('nobody goes past either price', function staysBetween() {
    expect(snapPrice({ ...bike, price: 900 })).toBe(420)
    expect(snapPrice({ ...bike, price: 10 })).toBe(340)
  })

  test('the knot never slides off the rope', function staysOnRope() {
    expect(readPlace({ ...bike, price: 900 })).toBe(1)
    expect(readPlace({ ...bike, price: 10 })).toBe(0)
  })

  test('their price can be reached between two steps', function reachesTheirs() {
    const oddPrices = { yourPrice: 340, theirPrice: 418, step: 5 }

    expect(snapPrice({ ...oddPrices, price: 418 })).toBe(418)
    expect(snapPrice({ ...oddPrices, price: 413 })).toBe(415)
  })

  test('equal prices leave the knot in the middle', function staysInMiddle() {
    expect(readPlace({ yourPrice: 50, theirPrice: 50, price: 50 })).toBe(0.5)
  })

  test('the difference carries its sign, and none is silent', function writesGaps() {
    expect(writeGap(45, writeEuros)).toBe('+€45')
    expect(writeGap(-35, writeEuros)).toBe('−€35')
    expect(writeGap(0, writeEuros)).toBe('')
  })
})

describe('the keyboard', function describeKeys() {
  test('right goes to their price, whichever is higher', function goesRight() {
    const key = 'ArrowRight'

    expect(readKeyedPrice({ ...bike, key, price: 380, direction: 'ltr' })).toBe(
      385,
    )
    expect(readKeyedPrice({ ...sale, key, price: 380, direction: 'ltr' })).toBe(
      375,
    )
  })

  test('left goes to their price in a right-to-left app', function goesLeft() {
    const key = 'ArrowLeft'

    expect(readKeyedPrice({ ...bike, key, price: 380, direction: 'rtl' })).toBe(
      385,
    )
  })

  test('up is always more money', function goesUp() {
    const key = 'ArrowUp'

    expect(readKeyedPrice({ ...sale, key, price: 380, direction: 'ltr' })).toBe(
      385,
    )
  })
})

describe('the rope', function describeRope() {
  const resting = { place: 0.5, pulledDown: 0, isHeld: false }

  test('the knot is under the finger with the next picture', function followsFinger() {
    const pose = createRestingPose(resting)
    const goal = { place: 0.8, pulledDown: 12, isHeld: true }
    const nextPose = movePose({ pose, goal, seconds: 1 / 60 })

    expect(nextPose.place.at).toBe(0.8)
    expect(nextPose.pulledDown.at).toBe(12)
  })

  test('let go, it comes to rest within two seconds', function comesToRest() {
    const goal = { place: 0.2, pulledDown: 0, isHeld: false }
    const held = createRestingPose({ place: 0.7, pulledDown: 28, isHeld: true })
    const frames = Array.from({ length: 120 })

    const lastPose = frames.reduce<RopePose>(function drawFrame(pose) {
      return movePose({ pose, goal, seconds: 1 / 60 })
    }, held)

    expect(isAtRest(held, goal)).toBe(false)
    expect(isAtRest(lastPose, goal)).toBe(true)
  })

  test('with less motion wanted, the rope asks for no next picture', function standsStill() {
    const pose = createRestingPose(resting)
    const goal = { place: 0.8, pulledDown: 0, isHeld: false }

    expect(needsNextFrame({ pose, goal, isMotionReduced: false })).toBe(true)
    expect(needsNextFrame({ pose, goal, isMotionReduced: true })).toBe(false)
  })

  test('a held rope is tighter than a resting one', function getsTighter() {
    const restingRope = shapeRope(createRestingPose(resting), 300)
    const heldPose = createRestingPose({ ...resting, isHeld: true })
    const heldRope = shapeRope(heldPose, 300)

    expect(heldRope.yourMiddle.down).toBeLessThan(restingRope.yourMiddle.down)
  })

  test('the rope gives less the further it is pulled', function resists() {
    const firstPixels = resistPull(20)
    const nextPixels = resistPull(40) - firstPixels

    expect(nextPixels).toBeLessThan(firstPixels)
    expect(resistPull(4000)).toBeLessThan(31)
    expect(resistPull(-4000)).toBeGreaterThan(-31)
  })
})
