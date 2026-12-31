import { describe, expect, test } from 'vitest'

import {
  addStatusToBody,
  type ButtonStatus,
  createStatusPose,
  isStatusStill,
  moveStatus,
  pickPlateStatus,
  type StatusPose,
} from './status-button-places'

const box = { width: 152, height: 44, corner: 14 }
const wholeBody = {
  left: 0,
  right: box.width,
  top: 0,
  bottom: box.height,
  leftCorner: box.corner,
  rightCorner: box.corner,
}

const STATUSES: readonly ButtonStatus[] = ['idle', 'loading', 'done', 'failed']

interface Change {
  from: ButtonStatus
  to: ButtonStatus
}

function film({ from, to }: Change) {
  const poses: StatusPose[] = []
  let pose = createStatusPose(from)

  while (poses.length < 120) {
    pose = moveStatus({
      pose,
      status: to,
      height: box.height,
      seconds: 1 / 60,
    })
    poses.push(pose)
  }

  return poses
}

function endsEveryChange() {
  for (const from of STATUSES) {
    for (const to of STATUSES) {
      const lastPose = film({ from, to }).at(-1)

      expect(
        lastPose != null && isStatusStill(lastPose, to),
        `${from} to ${to}`,
      ).toBe(true)
    }
  }
}

function drawsTogetherToARoundBody() {
  const pose = createStatusPose('loading')
  const { left, right, leftCorner } = addStatusToBody(wholeBody, { pose, box })

  expect(right - left).toBe(box.height)
  expect(leftCorner).toBe(box.height / 2)
}

function keepsASquareButton() {
  const square = { ...box, width: 44 }
  const pose = createStatusPose('loading')
  const body = addStatusToBody(
    { ...wholeBody, right: 44 },
    { pose, box: square },
  )

  expect(body.right - body.left).toBe(44)
}

function movesHeavilyWhenItFails() {
  const nods = film({ from: 'loading', to: 'failed' }).map(
    function readNod(pose) {
      return pose.springs.endNod.at
    },
  )

  expect(Math.min(...nods)).toBeLessThan(-4)
}

function neverShowsTwoWordsAtOnce() {
  for (const { springs } of film({ from: 'idle', to: 'failed' })) {
    const seenTogether = Math.min(springs.label.at, springs.failedWords.at)

    expect(seenTogether).toBeLessThan(0.1)
  }
}

function liesFlatWhateverItWasDoing() {
  for (const status of STATUSES) {
    expect(pickPlateStatus(true, status)).toBe('idle')
    expect(pickPlateStatus(false, status)).toBe(status)
  }
}

describe('a button with a status', function describeStatus() {
  test('disabled wins from every status', liesFlatWhateverItWasDoing)
  test('comes to rest after every change of its status', endsEveryChange)
  test('is round while it works', drawsTogetherToARoundBody)
  test('keeps its size when it is square already', keepsASquareButton)
  test('shakes when it has failed', movesHeavilyWhenItFails)
  test(
    'never shows the old and the new words at once',
    neverShowsTwoWordsAtOnce,
  )
})
