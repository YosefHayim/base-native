import { describe, expect, test } from 'vitest'
import { BONES, KID_OUTSIDE_SCALE } from './skeleton-kid'
import { skeletonScene } from './skeleton-scene'
import { findPlaces, pickStory, poseSkeleton } from './skeleton-story'
import type { Point } from './spread-outlines'
import { drawSunAndMoon } from './sun-and-moon'
import {
  drawScene,
  RESTING_PROMISE,
  type SceneAction,
} from './theme-scene/theme-scene'

const SUN = drawSunAndMoon(0).disc
const MOON = drawSunAndMoon(1).disc

const FRAME_SECONDS = 1 / 60

// From the feet to the top of the skull, on a phone.
const SKULL_HEIGHT = 23
const STANDING_HEIGHT =
  (BONES.leg * 2 + BONES.torso + SKULL_HEIGHT) * KID_OUTSIDE_SCALE

const STORIES = [
  { width: 320, height: 568, button: { x: 284, y: 36 }, isGettingDark: true },
  { width: 390, height: 844, button: { x: 354, y: 60 }, isGettingDark: false },
  { width: 390, height: 844, button: { x: 200, y: 700 }, isGettingDark: true },
  {
    width: 1440,
    height: 900,
    button: { x: 1390, y: 40 },
    isGettingDark: false,
  },
]

type StoryOfOnePress = (typeof STORIES)[number]

function showAllMoments(story: StoryOfOnePress) {
  const { end } = pickStory(story.isGettingDark)
  const frames = Math.round(end / FRAME_SECONDS)

  return [...Array(frames).keys()].map(function showMoment(frame) {
    const seconds = frame * FRAME_SECONDS
    const pose = poseSkeleton({
      ...story,
      seconds,
      startPeek: 0,
      startRopeOut: 0,
    })

    return { seconds, pose }
  })
}

function measureWay(from: Point, to: Point) {
  return Math.hypot(from.x - to.x, from.y - to.y)
}

describe.each(STORIES)('a skeleton in %o', function describePress(story) {
  const { grab, floor, lift, release } = pickStory(story.isGettingDark)

  test('has its hand on the rope from the catch to the release', function holdsTheRope() {
    const holdingMoments = showAllMoments(story).filter(function isHolding({
      seconds,
    }) {
      return seconds >= grab && seconds <= release
    })

    expect(holdingMoments.length).toBeGreaterThan(50)

    for (const { pose } of holdingMoments) {
      const hand = pose.kid?.leftHand ?? { x: 0, y: 0 }

      expect(measureWay(hand, pose.ropeEnd)).toBeLessThan(0.01)
    }
  })

  test('hangs on the rope with both hands, and its arms never stretch', function gripsWithBoth() {
    const hangingMoments = showAllMoments(story).filter(function isHanging({
      seconds,
    }) {
      const isGoingDown = seconds > grab + 0.15 && seconds < floor - 0.13
      const isGoingUp = seconds > lift + 0.13 && seconds < release - 0.09

      return isGoingDown || isGoingUp
    })

    expect(hangingMoments.length).toBeGreaterThan(20)

    for (const { seconds, pose } of hangingMoments) {
      const { kid, ropeEnd } = pose

      if (kid == null) {
        throw new Error('The skeleton left the rope')
      }

      const armLength = BONES.arm * 2 * kid.scale
      const reach = measureWay(kid.rightShoulder, kid.rightHand)

      expect(kid.rightHand.x, `${seconds}`).toBeCloseTo(ropeEnd.x, 1)
      expect(kid.rightHand.y).toBeGreaterThan(ropeEnd.y)
      expect(reach, `${seconds}`).toBeLessThanOrEqual(armLength + 0.01)
    }
  })

  test('is as large as the page asks for, and stays on it', function fitsThePage() {
    const heightOutside = STANDING_HEIGHT * findPlaces(story).size
    let largest = 130

    if (story.width < 500) {
      largest = 90
    }

    expect(heightOutside).toBeGreaterThanOrEqual(largest)
    expect(heightOutside).toBeLessThanOrEqual(largest * 1.16)

    for (const { seconds, pose } of showAllMoments(story)) {
      if (pose.kid != null && seconds > grab) {
        expect(pose.kid.neck.x).toBeGreaterThan(12 * pose.kid.scale)
        expect(pose.kid.neck.x).toBeLessThan(story.width)
      }
    }
  })

  test('pulls the new page down with the hand', function pullsThePage() {
    const pullingMoments = showAllMoments(story).filter(function isPulling({
      seconds,
    }) {
      return seconds > grab + 0.2 && seconds < floor - 0.12
    })

    expect(pullingMoments.length).toBeGreaterThan(10)

    for (const { pose } of pullingMoments) {
      expect(pose.edge).toBeCloseTo(pose.ropeEnd.y, 1)
    }
  })

  test('changes its sign while the new page goes over the button', function changesSign() {
    const firstSign = Number(story.isGettingDark == false)
    const comingSign = Number(story.isGettingDark)

    for (const { seconds, pose } of showAllMoments(story)) {
      if (pose.edge <= story.button.y) {
        expect(pose.turned, `${seconds}`).toBe(firstSign)
      }

      if (pose.edge >= story.button.y + 50) {
        expect(pose.turned, `${seconds}`).toBe(comingSign)
      }
    }
  })

  test('always has a sign on its button', function showsSign() {
    const { end } = pickStory(story.isGettingDark)

    for (const { seconds } of showAllMoments(story)) {
      const { art } = drawScene(skeletonScene, {
        ...story,
        promise: RESTING_PROMISE,
        action: { kind: 'pressed', time: seconds / end },
      })

      for (const { shapes } of art) {
        const sign = shapes.find(function isSign({ transform = '' }) {
          return transform.endsWith('translate(-8 -8)')
        })
        const writtenScale = sign?.transform?.split('scale(').at(-1) ?? ''

        expect(sign?.stroke, `${seconds}`).toBe('ink')
        expect(sign?.opacity ?? 1).toBe(1)
        expect(Number.parseFloat(writtenScale)).toBeGreaterThan(0.7)
      }
    }
  })

  test('leaves the new page down once it has reached the floor', function leavesThePageDown() {
    const laterMoments = showAllMoments(story).filter(function isLater({
      seconds,
    }) {
      return seconds >= floor
    })

    for (const { pose } of laterMoments) {
      expect(pose.edge).toBe(story.height)
    }
  })

  test('never jumps between two pictures', function movesSmoothly() {
    const moments = showAllMoments(story)
    const longestStep = story.height * 0.16

    for (const [place, { pose }] of moments.entries()) {
      const pelvis = pose.kid?.pelvis
      const nextPelvis = moments[place + 1]?.pose.kid?.pelvis

      if (pelvis != null && nextPelvis != null) {
        expect(measureWay(pelvis, nextPelvis)).toBeLessThan(longestStep)
      }
    }
  })
})

describe('a rope in the hand of the reader', function describePull() {
  const story = {
    width: 390,
    height: 844,
    button: { x: 354, y: 60 },
    isGettingDark: true,
    promise: RESTING_PROMISE,
  }

  function showPages(action: SceneAction) {
    return drawScene(skeletonScene, { ...story, action }).pieces
  }

  test('takes the edge of the new page along', function followsTheFinger() {
    for (const y of [120, 300, 640]) {
      const pages = showPages({ kind: 'pulled', x: 280, y, speed: 0 })
      const outline = pages.at(-1)?.cut?.outline ?? []

      const heights = outline.map(function pickHeight(point) {
        return point.y
      })

      expect(Math.abs(Math.max(...heights) - y)).toBeLessThan(26)
    }
  })

  test('changes the sign only while the edge goes over the button', function changesSign() {
    function readSigns(y: number, isGettingDark: boolean) {
      const { art } = drawScene(skeletonScene, {
        ...story,
        isGettingDark,
        action: { kind: 'pulled', x: 280, y, speed: 0 },
      })

      return art
        .flatMap(function listShapes({ shapes }) {
          return shapes
        })
        .filter(function isSunOrMoon({ path }) {
          return path == SUN || path == MOON
        })
        .map(function pickPath({ path }) {
          return path
        })
    }

    const above = story.button.y - 10
    const below = story.button.y + 50

    expect(new Set(readSigns(above, true))).toEqual(new Set([SUN]))
    expect(new Set(readSigns(below, true))).toEqual(new Set([MOON]))
    expect(new Set(readSigns(above, false))).toEqual(new Set([MOON]))
    expect(new Set(readSigns(below, false))).toEqual(new Set([SUN]))
  })

  test('rolls the new page up again after a short pull', function rollsUp() {
    const pages = showPages({
      kind: 'rolling-up',
      x: 280,
      y: 200,
      seconds: 0.4,
    })

    expect(pages).toEqual([{ page: 'old' }])
  })

  test('brings the new page all the way after a long pull', function finishes() {
    const seconds = skeletonScene.rope?.readSecondsToFinish(500, 844) ?? 0
    const pages = showPages({ kind: 'finishing', x: 280, y: 500, seconds })

    expect(pages).toEqual([{ page: 'new' }])
  })
})

test('a page that has reached the floor never shows the old one again', function staysDown() {
  const screen = { width: 390, height: 844, button: { x: 354, y: 60 } }

  for (const y of [300, 500, 700]) {
    const lastSecond = skeletonScene.rope?.readSecondsToFinish(y, 844) ?? 0
    const frames = Math.round(lastSecond / FRAME_SECONDS)

    const pictures = [...Array(frames).keys()].map(function show(frame) {
      const { pieces } = drawScene(skeletonScene, {
        ...screen,
        isGettingDark: true,
        promise: RESTING_PROMISE,
        action: {
          kind: 'finishing',
          x: 280,
          y,
          seconds: frame * FRAME_SECONDS,
        },
      })

      return pieces
    })

    const firstWholePicture = pictures.findIndex(function isWhole(pieces) {
      return pieces.length == 1
    })

    expect(firstWholePicture).toBeGreaterThan(0)

    for (const pieces of pictures.slice(firstWholePicture)) {
      expect(pieces).toEqual([{ page: 'new' }])
    }
  }
})

test('the rope looks out where the skeleton catches it', function hangsInReach() {
  const screen = { width: 390, height: 844, button: { x: 354, y: 60 } }
  const { ropeX, grabY } = findPlaces(screen)

  const ropeEnd = skeletonScene.rope?.findEnd({
    ...screen,
    isGettingDark: true,
    action: { kind: 'resting' },
    promise: { ...RESTING_PROMISE, heavySpring: 1 },
  })

  expect(ropeEnd?.x).toBeCloseTo(ropeX, 0)
  expect(ropeEnd?.y).toBeCloseTo(grabY, 0)
})
