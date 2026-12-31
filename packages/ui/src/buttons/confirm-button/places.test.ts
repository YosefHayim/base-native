import { describe, expect, test } from 'vitest'

import {
  type AnswersGoal,
  type AnswersPose,
  areAnswersStill,
  createAnswersPose,
  isWhole,
  moveAnswers,
  placeAnswers,
  readAnswersBody,
} from './confirm-button-places'

const box = { width: 152, height: 44, corner: 14 }
const places = placeAnswers({ box, first: 88, second: 80, roomAtEnd: 200 })
const asking: AnswersGoal = { isAsking: true, isPressed: false, box, places }
const atRest: AnswersGoal = { ...asking, isAsking: false }

interface Journey {
  pose: AnswersPose
  goal: AnswersGoal
  pictures?: number
}

function film({ pose, goal, pictures = 120 }: Journey) {
  const poses: AnswersPose[] = []
  let shownPose = pose

  while (poses.length < pictures) {
    shownPose = moveAnswers({ pose: shownPose, goal, seconds: 1 / 60 })
    poses.push(shownPose)
  }

  return poses
}

function comesApartAndJoins() {
  const apart = film({ pose: createAnswersPose(atRest), goal: asking }).at(-1)

  if (apart == null) {
    throw new Error('The journey has no pictures')
  }

  expect(areAnswersStill(apart, asking)).toBe(true)
  expect(apart.isSplit).toBe(true)

  const joined = film({ pose: apart, goal: atRest }).at(-1)

  expect(joined != null && areAnswersStill(joined, atRest)).toBe(true)
  expect(joined != null && isWhole(joined)).toBe(true)
}

// Whoever says yes at once must never leave a button in two halves behind.
function joinsAlsoFromHalfApart() {
  for (const pictures of [1, 2, 4, 8]) {
    const halfApart = film({
      pose: createAnswersPose(atRest),
      goal: asking,
      pictures,
    }).at(-1)

    if (halfApart == null) {
      throw new Error('The journey has no pictures')
    }

    const joined = film({ pose: halfApart, goal: atRest }).at(-1)

    expect(joined != null && isWhole(joined)).toBe(true)
  }
}

// The button takes its place back only when the body is as wide as the button.
function isWholeOnlyInItsOldSize() {
  const poses = film({ pose: createAnswersPose(asking), goal: atRest })
  const firstWhole = poses.find(isWhole)

  if (firstWhole == null) {
    throw new Error('It never became one button again')
  }

  const { left, right } = readAnswersBody(firstWhole, box)

  expect(firstWhole.isSplit).toBe(false)
  expect(Math.abs(left)).toBeLessThan(1)
  expect(Math.abs(right - box.width)).toBeLessThan(1)
}

function sharesTheRoomOfAWideButton() {
  const wide = placeAnswers({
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
  const inTheMiddle = placeAnswers({
    box,
    first: 88,
    second: 80,
    roomAtEnd: 50,
  })
  const atTheEnd = placeAnswers({ box, first: 88, second: 80, roomAtEnd: 6 })

  expect(inTheMiddle.start).toBe(0)
  expect(inTheMiddle.end).toBe(178)
  expect(atTheEnd.end).toBe(158)
  expect(atTheEnd.start).toBe(-20)
}

describe('a button that asks first', function describeAnswers() {
  test('comes apart, and becomes one button again', comesApartAndJoins)
  test('becomes one again after a very quick answer', joinsAlsoFromHalfApart)
  test('is whole only in its old size', isWholeOnlyInItsOldSize)
  test('gives both answers their share', sharesTheRoomOfAWideButton)
  test('grows over its start where the screen ends', growsWhereThereIsRoom)
})
