import { describe, expect, test } from 'vitest'

import { bendRod, findBackGrip } from './fishing-rod'
import { findHangingPoint, fishingScene } from './fishing-scene'
import { type FishingPose, pickFishingStory, poseFisher } from './fishing-story'
import type { Point } from './spread-outlines'
import { findStickJoints } from './stick-figure'
import {
  drawScene,
  RESTING_PROMISE,
  type SceneScreen,
} from './theme-scene/theme-scene'

const PICTURES_PER_SECOND = 120
const HOLDS_FROM = 0.4

const SCREENS: SceneScreen[] = [
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 844, button: { x: 352, y: 98 } },
  { width: 390, height: 844, button: { x: 220, y: 700 } },
  { width: 1440, height: 900, button: { x: 1400, y: 110 } },
]

const STORIES = SCREENS.flatMap(function playBothWays(screen) {
  return [
    { ...screen, isGettingDark: true },
    { ...screen, isGettingDark: false },
  ]
})

type OneStory = (typeof STORIES)[number]

function listSeconds(start: number, end: number): number[] {
  const pictures = Math.floor((end - start) * PICTURES_PER_SECOND)

  return [...Array(pictures).keys()].map(function findSecond(picture) {
    return start + picture / PICTURES_PER_SECOND
  })
}

function measure(from: Point, to: Point): number {
  return Math.hypot(from.x - to.x, from.y - to.y)
}

function poseAt(screen: OneStory, seconds: number): FishingPose {
  return poseFisher({
    screen,
    isGettingDark: screen.isGettingDark,
    seconds,
    lookingOut: 0,
    clockSeconds: 0,
  })
}

function showEdge(screen: OneStory, seconds: number): Point[] {
  const { end } = pickFishingStory(screen.isGettingDark)

  const { pieces } = drawScene(fishingScene, {
    ...screen,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time: seconds / end },
  })

  return pieces.at(-1)?.cut?.outline ?? []
}

describe.each(STORIES)(
  'on $width x $height, getting dark: $isGettingDark',
  function describeStory(story) {
    const { bite, end } = pickFishingStory(story.isGettingDark)

    test('both hands hold the rod while the line is out, one behind the other', function holdsTheRod() {
      for (const seconds of listSeconds(HOLDS_FROM, end - 0.4)) {
        const { kid, rod } = poseAt(story, seconds)
        const { leftArm, rightArm } = findStickJoints(kid)
        const palmWidth = 2 * 2.3 * kid.scale

        expect(measure(leftArm.end, rod.grip), `${seconds}`).toBeLessThan(0.5)
        expect(
          measure(rightArm.end, findBackGrip(rod)),
          `${seconds}`,
        ).toBeLessThan(0.5)
        expect(
          measure(leftArm.end, rightArm.end),
          `${seconds}`,
        ).toBeGreaterThan(palmWidth * 1.3)
      }
    })

    test('the line is whole: from the tip of the rod to the hook, and taut after the bite', function hasOneLine() {
      for (const seconds of listSeconds(HOLDS_FROM, end - 0.4)) {
        const { line, rod } = poseAt(story, seconds)

        expect(line.tip).toEqual(bendRod(rod).at(-1))
        expect(line.hook.y).toBeGreaterThan(line.tip.y)
      }

      for (const seconds of listSeconds(bite + 0.02, bite + 0.7)) {
        expect(poseAt(story, seconds).line.slack, `${seconds}`).toBeCloseTo(0)
      }
    })

    test('the rod bends, but never gets longer', function keepsItsLength() {
      const straight = poseAt(story, HOLDS_FROM).rod.length

      for (const seconds of listSeconds(HOLDS_FROM, end - 0.4)) {
        const points = bendRod(poseAt(story, seconds).rod)
        let length = 0

        for (const [place, point] of points.slice(1).entries()) {
          length += measure(point, points[place] ?? point)
        }

        expect(length).toBeCloseTo(straight, 3)
      }
    })

    test('the new page hangs on the hook', function hangsOnTheHook() {
      for (const seconds of listSeconds(bite + 0.12, bite + 0.7)) {
        const { line, size } = poseAt(story, seconds)
        const hangingFrom = findHangingPoint(
          line.hook,
          story.isGettingDark,
          size,
        )
        const edge = showEdge(story, seconds)

        const distances = edge.map(function measureCorner(corner) {
          return measure(corner, hangingFrom)
        })
        const highest = edge.map(function readHeight({ y }) {
          return y
        })

        expect(Math.min(...distances), `${seconds}`).toBeLessThan(0.01)
        // Only a small wave may be higher.
        expect(Math.min(...highest)).toBeGreaterThan(hangingFrom.y - 6)
      }
    })

    test('it comes up with jerks: after a heave it slips back', function slipsBack() {
      const heights = listSeconds(bite + 0.1, bite + 0.9).map(
        function findHook(seconds) {
          return poseAt(story, seconds).line.hook.y
        },
      )
      let slipped = 0
      let lastHeight = heights[0] ?? 0

      for (const height of heights) {
        slipped += Math.max(height - lastHeight, 0)
        lastHeight = height
      }

      const wholeWay = story.height - poseAt(story, bite).stool.y

      expect(slipped).toBeGreaterThan(wholeWay * 0.12)
    })

    test('the kid sits whole on the screen, and nothing jumps', function staysOnTheScreen() {
      const longestStep = 0.035 * Math.hypot(story.width, story.height)
      let last = poseAt(story, 0)

      for (const seconds of listSeconds(0, end)) {
        const pose = poseAt(story, seconds)
        const headRadius = 12 * pose.kid.scale

        expect(pose.kid.neck.x).toBeLessThan(story.width - headRadius * 0.9)
        expect(measure(pose.stool, last.stool)).toBeLessThan(longestStep)
        expect(measure(pose.kid.neck, last.kid.neck)).toBeLessThan(longestStep)
        expect(measure(pose.rod.grip, last.rod.grip)).toBeLessThan(longestStep)
        last = pose
      }
    })

    test('the button is back at its place at the end', function comesBack() {
      expect(poseAt(story, 0).stool).toEqual(story.button)
      expect(poseAt(story, end).stool).toEqual(story.button)
    })
  },
)
