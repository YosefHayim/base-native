import { describe, expect, test } from 'vitest'

import {
  createRestingPose,
  isLiquidStill,
  type LiquidGoal,
  type LiquidPose,
  moveLiquid,
  readLiquidBody,
} from './liquid-places'
import type { ButtonNudge } from './press-movement'

const box = { width: 152, height: 44, corner: 14 }
const atRest: LiquidGoal = {
  isPressed: false,
  isDisabled: false,
  height: box.height,
  nudge: { number: 0, kind: 'refusal' },
  canLieFlat: true,
}
const pressed = { ...atRest, isPressed: true }
const disabled = { ...atRest, isDisabled: true }

interface Journey {
  pose: LiquidPose
  goal: LiquidGoal
  pictures?: number
}

function film({ pose, goal, pictures = 120 }: Journey) {
  const poses: LiquidPose[] = []
  let shownPose = pose

  while (poses.length < pictures) {
    shownPose = moveLiquid({ pose: shownPose, goal, seconds: 1 / 60 })
    poses.push(shownPose)
  }

  return poses
}

function findLastPose(journey: Journey) {
  const lastPose = film(journey).at(-1)

  if (lastPose == null) {
    throw new Error('The journey has no pictures')
  }

  return lastPose
}

function endsEveryChange() {
  const goals = [atRest, pressed, disabled]

  for (const before of goals) {
    for (const after of goals) {
      const pose = createRestingPose(before)
      const lastPose = findLastPose({ pose, goal: after })

      expect(isLiquidStill(lastPose, after)).toBe(true)
    }
  }
}

function endsAfterTwoQuickPresses() {
  const once = findLastPose({
    pose: createRestingPose(atRest),
    goal: pressed,
    pictures: 3,
  })
  const between = findLastPose({ pose: once, goal: atRest, pictures: 2 })
  const twice = findLastPose({ pose: between, goal: pressed, pictures: 3 })
  const lastPose = findLastPose({ pose: twice, goal: atRest })

  expect(isLiquidStill(lastPose, atRest)).toBe(true)
}

function drainsInTheMiddleOfAPress() {
  const halfPressed = findLastPose({
    pose: createRestingPose(atRest),
    goal: pressed,
    pictures: 3,
  })
  const lastPose = findLastPose({ pose: halfPressed, goal: disabled })

  expect(lastPose.springs.press.at).toBeCloseTo(0)
  expect(lastPose.springs.fill.at).toBeCloseTo(0)
  expect(readLiquidBody(lastPose, box).top).toBeCloseTo(6)
}

function staysStillForANewDesign() {
  const taller = { ...atRest, height: 50 }
  const pose = createRestingPose(atRest)
  const body = readLiquidBody(pose, { width: 170, height: 50, corner: 0 })

  expect(isLiquidStill(pose, taller)).toBe(true)
  expect(body).toEqual({
    left: 0,
    right: 170,
    top: 0,
    bottom: 50,
    leftCorner: 0,
    rightCorner: 0,
  })
}

function answersEveryNudgeOnce() {
  const kinds: ButtonNudge['kind'][] = ['refusal', 'drop-out', 'drop-in']

  for (const kind of kinds) {
    const goal = { ...disabled, nudge: { number: 1, kind } }
    const poses = film({ pose: createRestingPose(disabled), goal })
    const secondPose = poses[1]
    const lastPose = poses.at(-1)

    if (secondPose == null || lastPose == null) {
      throw new Error('The journey has no pictures')
    }

    const { left, right } = readLiquidBody(secondPose, box)

    expect(Math.abs(left) + Math.abs(right - box.width)).toBeGreaterThan(0.5)
    expect(isLiquidStill(lastPose, goal)).toBe(true)
  }
}

describe('the liquid plate of a button', function describeLiquid() {
  test('comes to rest after every change', endsEveryChange)
  test('comes to rest after two quick presses', endsAfterTwoQuickPresses)
  test(
    'lies flat and empty when it is disabled during a press',
    drainsInTheMiddleOfAPress,
  )
  test('stands still when the app gets a new design', staysStillForANewDesign)
  test('answers a nudge once and comes to rest', answersEveryNudgeOnce)
})
