import { describe, expect, test } from 'vitest'

import {
  createRestingMarker,
  findNearestFrame,
  isMarkerStill,
  type MarkerGoal,
  type MarkerPose,
  type MarkerStrength,
  moveMarker,
  readHeldGoal,
  readMarkerBox,
  readRestingGoal,
} from './moving-marker-shape'

const STRENGTHS: readonly MarkerStrength[] = ['calm', 'soft', 'lively']
const TRACK_INSET = 3
const THICKNESS = 32

const day = { name: 'day', left: 3, width: 70 }
const week = { name: 'week', left: 73, width: 70 }
const month = { name: 'month', left: 143, width: 70 }
const frames = [day, week, month]
const trackWidth = 216

interface Journey {
  pose: MarkerPose
  goal: MarkerGoal
  strength: MarkerStrength
  pictures?: number
}

function film({ pose, goal, strength, pictures = 90 }: Journey) {
  const poses: MarkerPose[] = []
  let shownPose = pose

  while (poses.length < pictures) {
    shownPose = moveMarker({
      pose: shownPose,
      goal,
      strength,
      seconds: 1 / 60,
    })
    poses.push(shownPose)
  }

  return poses
}

function filmFromDayToMonth(strength: MarkerStrength) {
  return film({
    pose: createRestingMarker(readRestingGoal(day, false)),
    goal: readRestingGoal(month, false),
    strength,
  })
}

function readBoxes(poses: readonly MarkerPose[], strength: MarkerStrength) {
  return poses.map(function readBox(pose) {
    return readMarkerBox({ pose, thickness: THICKNESS, strength })
  })
}

describe('a marker on its way', function describeWay() {
  test.each(STRENGTHS)(
    '%s: the leading edge arrives first',
    function leadsWithFrontEdge(strength) {
      const poses = filmFromDayToMonth(strength)

      const rightArrives = poses.findIndex(function isRightThere(pose) {
        return pose.right.at >= month.left + month.width - 1
      })
      const leftArrives = poses.findIndex(function isLeftThere(pose) {
        return pose.left.at >= month.left - 1
      })

      expect(rightArrives).toBeGreaterThan(0)
      expect(rightArrives).toBeLessThan(leftArrives)
    },
  )

  test.each(STRENGTHS)(
    '%s: it is longer and thinner',
    function stretchesAndThins(strength) {
      const boxes = readBoxes(filmFromDayToMonth(strength), strength)
      const longest = boxes.toSorted(function compareWidth(one, other) {
        return other.width - one.width
      })[0]

      expect(longest?.width).toBeGreaterThan(day.width * 1.15)
      expect(longest?.width).toBeLessThan(day.width * 2)
      expect(longest?.height).toBeLessThan(THICKNESS)
    },
  )

  test.each(STRENGTHS)(
    '%s: it never leaves its track',
    function staysOnTrack(strength) {
      const boxes = readBoxes(filmFromDayToMonth(strength), strength)
      const rightEdges = boxes.map(function readRight(box) {
        return box.left + box.width
      })

      expect(Math.max(...rightEdges)).toBeLessThanOrEqual(trackWidth)
    },
  )

  test.each(STRENGTHS)(
    '%s: it settles in under a second',
    function settlesInTime(strength) {
      const goal = readRestingGoal(month, false)
      const lastPose = filmFromDayToMonth(strength)[59]

      expect(lastPose && isMarkerStill(lastPose, goal)).toBe(true)
    },
  )

  test('pressed again on the way, it keeps its speed', function keepsSpeed() {
    const [, , , onTheWay] = filmFromDayToMonth('calm')

    if (onTheWay == null) {
      throw new Error('The marker did not move')
    }

    const turned = moveMarker({
      pose: onTheWay,
      goal: readRestingGoal(day, false),
      strength: 'calm',
      seconds: 1 / 240,
    })

    expect(onTheWay.right.speed).toBeGreaterThan(500)
    expect(turned.right.speed).toBeGreaterThan(onTheWay.right.speed * 0.6)
    expect(turned.right.at).toBeGreaterThan(onTheWay.right.at)
  })
})

describe('a marker under a finger', function describeFinger() {
  test('it is as wide as the choices it is between', function mixesWidths() {
    const narrow = { left: 0, width: 40 }
    const wide = { left: 40, width: 100 }

    const halfway = readHeldGoal({ center: 55, frames: [wide, narrow] })

    expect(halfway.restingWidth).toBe(70)
  })

  test('past the end it gives a little and stays on its track', function givesPastTheEnd() {
    const goal = readHeldGoal({ center: 900, frames })
    const backMoved = goal.left - month.left
    const frontMoved = goal.right - (month.left + month.width)

    expect(backMoved).toBeGreaterThan(2)
    expect(frontMoved).toBeGreaterThan(0)
    expect(frontMoved).toBeLessThan(TRACK_INSET)
  })

  test('dropped, it belongs to the nearest choice', function dropsNearest() {
    expect(findNearestFrame(frames, 105)).toBe(week)
    expect(findNearestFrame(frames, 150)).toBe(month)
    expect(findNearestFrame(frames, -40)).toBe(day)
  })
})
