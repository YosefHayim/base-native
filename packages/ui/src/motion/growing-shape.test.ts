import { describe, expect, test } from 'vitest'

import {
  createRestingGrowth,
  type GrowingPose,
  isGrowthStill,
  isPictureGone,
  moveGrowth,
  readGrowingFrame,
  readStartFrame,
} from './growing-shape'

const button = { left: 100, top: 200, width: 80, height: 36 }
const menuBelow = { left: 100, top: 240, width: 200, height: 160 }

function filmOpening() {
  const poses: GrowingPose[] = []
  let pose = createRestingGrowth(0)

  while (poses.length < 60) {
    pose = moveGrowth({ pose, goal: 1, strength: 'calm', seconds: 1 / 60 })
    poses.push(pose)
  }

  return poses
}

describe('where a panel starts to grow', function describeStart() {
  test('a panel below its button starts at the lower edge', function startsBelow() {
    const start = readStartFrame(button, menuBelow)

    expect(start).toEqual({ left: 100, top: 228, width: 80, height: 8 })
  })

  test('a panel above its button starts at the upper edge', function startsAbove() {
    const start = readStartFrame(button, { ...menuBelow, top: 30 })

    expect(start).toEqual({ left: 100, top: 200, width: 80, height: 8 })
  })

  test('a list over its button starts as the button', function startsAsButton() {
    const start = readStartFrame(button, { ...menuBelow, top: 190 })

    expect(start).toEqual(button)
  })

  test('a menu for a pressed point starts at the point', function startsAtPoint() {
    const point = { left: 40, top: 60, width: 0, height: 0 }
    const start = readStartFrame(point, { ...menuBelow, left: 40, top: 60 })

    expect(start).toEqual(point)
  })
})

describe('a panel that grows', function describeGrowth() {
  test('it opens to the side first and then runs down', function opensAcrossFirst() {
    const halfOpen = filmOpening()[6]

    expect(halfOpen?.across.at).toBeGreaterThan((halfOpen?.down.at ?? 1) + 0.05)
  })

  test('it ends at its own place and size within a second', function endsAtItsPlace() {
    const pose = filmOpening().at(-1) ?? createRestingGrowth(0)
    const frame = readGrowingFrame({ from: button, to: menuBelow, pose })

    expect(isGrowthStill(pose, 1)).toBe(true)
    expect(frame.width).toBeCloseTo(menuBelow.width, 0)
    expect(frame.height).toBeCloseTo(menuBelow.height, 0)
  })

  test('closed, it is back in its button in a fifth of a second', function closesFast() {
    let pose = createRestingGrowth(1)
    let frames = 0

    while (isPictureGone(pose) == false && frames < 60) {
      pose = moveGrowth({ pose, goal: 0, strength: 'calm', seconds: 1 / 60 })
      frames += 1
    }

    expect(frames).toBeGreaterThan(8)
    expect(frames).toBeLessThanOrEqual(12)
  })

  test('on the way back it never gets smaller than its button', function staysAsBigAsButton() {
    let pose = createRestingGrowth(1)
    const heights: number[] = []

    while (heights.length < 60) {
      pose = moveGrowth({ pose, goal: 0, strength: 'lively', seconds: 1 / 60 })
      const frame = readGrowingFrame({ from: button, to: menuBelow, pose })

      heights.push(frame.height)
    }

    expect(Math.min(...heights)).toBeGreaterThan(button.height - 0.5)
  })
})
