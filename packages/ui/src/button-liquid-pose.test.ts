import { describe, expect, test } from 'vitest'

import { readWholeBody } from './button-liquid-body'
import {
  type ButtonGoal,
  type ButtonMoment,
  type ButtonPose,
  createRestingPose,
  isButtonStill,
  moveButton,
  splitButton,
} from './button-liquid-pose'

const box = { width: 152, height: 44, corner: 14 }
const split = splitButton({ box, first: 88, second: 80, roomAtEnd: 200 })
const atRest: ButtonGoal = {
  moment: 'rest',
  isPressed: false,
  box,
  split,
  nudge: { number: 0, kind: 'refusal' },
  canLieFlat: true,
}

const MOMENTS: readonly ButtonMoment[] = [
  'rest',
  'working',
  'done',
  'failed',
  'asking',
  'disabled',
]

interface Journey {
  pose: ButtonPose
  goal: ButtonGoal
  pictures?: number
}

function film({ pose, goal, pictures = 120 }: Journey) {
  const poses: ButtonPose[] = []
  let shownPose = pose

  while (poses.length < pictures) {
    shownPose = moveButton({ pose: shownPose, goal, seconds: 1 / 60 })
    poses.push(shownPose)
  }

  return poses
}

function restIn(moment: ButtonMoment) {
  return createRestingPose({ ...atRest, moment })
}

function readWidth(pose: ButtonPose) {
  const body = readWholeBody(pose, box)

  return body.right - body.left
}

function endsEveryChange() {
  for (const before of MOMENTS) {
    for (const after of MOMENTS) {
      const goal = { ...atRest, moment: after }
      const lastPose = film({ pose: restIn(before), goal }).at(-1)

      expect(
        lastPose != null && isButtonStill(lastPose, goal),
        `${before} to ${after}`,
      ).toBe(true)
    }
  }
}

function drawsTogetherToARoundBody() {
  const working = restIn('working')

  expect(readWidth(working)).toBe(box.height)
  expect(readWholeBody(working, box).leftCorner).toBe(box.height / 2)
}

function staysStillForANewDesign() {
  const otherBox = { width: 170, height: 50, corner: 0 }
  const goal = { ...atRest, box: otherBox }

  expect(isButtonStill(restIn('rest'), goal)).toBe(true)
  expect(readWholeBody(restIn('rest'), otherBox).leftCorner).toBe(0)
}

function movesHeavilyWhenItFails() {
  const goal = { ...atRest, moment: 'failed' as const }
  const poses = film({ pose: restIn('working'), goal })
  const furthest = Math.min(
    ...poses.map(function readNod(pose) {
      return pose.springs.endNod.at
    }),
  )

  expect(furthest).toBeLessThan(-4)
}

function neverShowsTwoWordsAtOnce() {
  const goal = { ...atRest, moment: 'failed' as const }

  for (const { springs } of film({ pose: restIn('rest'), goal })) {
    const seenTogether = Math.min(springs.label.at, springs.failedWords.at)

    expect(seenTogether).toBeLessThan(0.1)
  }
}

function joinsBeforeItWorks() {
  const goal = { ...atRest, moment: 'working' as const }
  const poses = film({ pose: restIn('asking'), goal })
  const splitPoses = poses.filter(function isApart(pose) {
    return pose.isSplit
  })

  expect(splitPoses.length).toBeGreaterThan(3)

  for (const pose of splitPoses) {
    expect(pose.springs.ring.at).toBeLessThan(0.05)
  }
}

function refusesOnce() {
  const goal = {
    ...atRest,
    moment: 'disabled' as const,
    nudge: { number: 1, kind: 'refusal' as const },
  }
  const poses = film({ pose: restIn('disabled'), goal })
  const lastPose = poses.at(-1)
  const secondPose = poses[1]

  expect(secondPose?.springs.endNod.at).toBeGreaterThan(1)
  expect(lastPose != null && isButtonStill(lastPose, goal)).toBe(true)
}

function sharesTheRoomOfAWideButton() {
  const wide = splitButton({
    box: { ...box, width: 340 },
    first: 88,
    second: 80,
    roomAtEnd: 0,
  })

  expect(wide.start).toBe(0)
  expect(wide.end).toBe(340)
  expect(wide.secondStart - wide.firstEnd).toBe(10)
}

function growsWhereThereIsRoom() {
  const inTheMiddle = splitButton({
    box,
    first: 88,
    second: 80,
    roomAtEnd: 50,
  })
  const atTheEnd = splitButton({ box, first: 88, second: 80, roomAtEnd: 6 })

  expect(inTheMiddle.start).toBe(0)
  expect(inTheMiddle.end).toBe(178)
  expect(atTheEnd.end).toBe(158)
  expect(atTheEnd.start).toBe(-20)
}

describe('a liquid button', function describeLiquidButton() {
  test('comes to rest after every change of its state', endsEveryChange)
  test('is round while it works', drawsTogetherToARoundBody)
  test('stands still when the app gets a new design', staysStillForANewDesign)
  test('shakes when it has failed', movesHeavilyWhenItFails)
  test(
    'never shows the old and the new words at once',
    neverShowsTwoWordsAtOnce,
  )
  test('is one again before it starts to work', joinsBeforeItWorks)
  test('moves a little for a press it refuses', refusesOnce)
  test('gives both answers their share', sharesTheRoomOfAWideButton)
  test('grows over its start where the screen ends', growsWhereThereIsRoom)
})
