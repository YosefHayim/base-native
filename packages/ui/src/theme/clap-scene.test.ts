import { describe, expect, test } from 'vitest'

import { clapScene } from './clap-scene'
import { findTouch, pickClapStory, placeMoon, poseKid } from './clap-story'
import { lieDown } from './clapping-kid'
import { SCENE_BUTTON_RADIUS } from './scene-button'
import type { Point } from './spread-outlines'
import { findStickJoints } from './stick-figure'
import {
  drawScene,
  PAGES_ARE_OPEN_AT,
  type PagePiece,
  RESTING_PROMISE,
  type SceneScreen,
} from './theme-scene/theme-scene'

const PICTURES_PER_SECOND = 120

const SCREENS: SceneScreen[] = [
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 844, button: { x: 352, y: 98 } },
  { width: 390, height: 844, button: { x: 352, y: 800 } },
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

function findBody(screen: OneStory, seconds: number) {
  const { isGettingDark } = screen
  const story = pickClapStory(isGettingDark)
  const moon = placeMoon({ screen, story, seconds, lookingOut: 0 })
  const kid = poseKid({ isGettingDark, seconds, footSwing: 0 })
  const pose = lieDown(moon, kid)
  const { leftArm, rightArm } = findStickJoints(pose)

  return { moon, pose, left: leftArm.end, right: rightArm.end }
}

function showPieces(screen: OneStory, seconds: number): PagePiece[] {
  const { end } = pickClapStory(screen.isGettingDark)

  const { pieces } = drawScene(clapScene, {
    ...screen,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time: seconds / end },
  })

  return pieces
}

function findCut(pieces: readonly PagePiece[]) {
  return pieces.at(-1)?.cut
}

describe.each(STORIES)(
  'on $width x $height, getting dark: $isGettingDark',
  function describeStory(story) {
    const { firstClap, secondClap, end } = pickClapStory(story.isGettingDark)

    test('the hands meet twice, and are apart before and after it', function clapsTwice() {
      const { scale } = findBody(story, firstClap).moon
      const touching = 5.2 * scale

      for (const clap of [firstClap, secondClap]) {
        const atTouch = findBody(story, clap)
        const before = findBody(story, clap - 0.09)
        const after = findBody(story, clap + 0.12)

        expect(measure(atTouch.left, atTouch.right)).toBeLessThan(touching)
        expect(measure(before.left, before.right)).toBeGreaterThan(
          touching * 1.6,
        )
        expect(measure(after.left, after.right)).toBeGreaterThan(touching * 1.2)
      }
    })

    test('the sound starts between the hands, and only when they touch', function startsAtTheHands() {
      const clapStory = pickClapStory(story.isGettingDark)

      for (const clap of [firstClap, secondClap]) {
        const { left, right, moon } = findBody(story, clap)
        const touch = findTouch(story, clapStory, clap)
        const justBefore = findCut(showPieces(story, clap - 0.001))
        const justAfter = findCut(showPieces(story, clap + 0.004))
        const outline = justAfter?.outline ?? []

        expect(measure(touch, left)).toBeLessThan(6 * moon.scale)
        expect(measure(touch, right)).toBeLessThan(6 * moon.scale)
        expect(justBefore).toBeUndefined()
        expect(outline.length).toBeGreaterThan(0)

        for (const corner of outline) {
          expect(measure(corner, touch)).toBeLessThan(28)
        }
      }
    })

    test('the first clap leaves the old page, the second one changes it', function changesWithTheSecondClap() {
      expect(showPieces(story, secondClap - 0.005)).toEqual([{ page: 'old' }])
      expect(showPieces(story, end - 0.4)).toEqual([{ page: 'new' }])
    })

    test('the edge of the sound never jumps and never runs back', function runsOutward() {
      const clapStory = pickClapStory(story.isGettingDark)
      const touch = findTouch(story, clapStory, secondClap)
      const farthestStep = 0.05 * Math.hypot(story.width, story.height)
      let lastDistance = 0

      for (const seconds of listSeconds(secondClap + 0.01, secondClap + 0.6)) {
        const outline = findCut(showPieces(story, seconds))?.outline ?? []
        const distances = outline.map(function measureCorner(corner) {
          return measure(corner, touch)
        })
        const nearest = Math.min(...distances)

        expect(nearest, `${seconds}`).toBeGreaterThan(lastDistance - 1)
        expect(nearest - lastDistance).toBeLessThan(farthestStep)
        lastDistance = nearest
      }
    })

    test('the phone never cuts more than the sound has reached', function cutsInside() {
      for (const seconds of listSeconds(secondClap + 0.01, secondClap + 0.6)) {
        const cut = findCut(showPieces(story, seconds))
        const touch = findTouch(
          story,
          pickClapStory(story.isGettingDark),
          secondClap,
        )

        if (cut?.phoneCut.kind != 'oval') {
          throw new Error('The sound is round on a phone')
        }

        for (const corner of cut.outline) {
          const distance = measure(corner, touch)

          expect(distance).toBeGreaterThan(cut.phoneCut.radiusAlong - 0.01)
        }
      }
    })

    test('the kid stays whole on the screen, and nothing on it jumps', function moveSmoothly() {
      const longestStep = 5 * findBody(story, firstClap).moon.scale
      let last = findBody(story, 0)

      for (const seconds of listSeconds(0, end)) {
        const body = findBody(story, seconds)
        const pelvis = body.pose.pelvis

        expect(measure(body.left, last.left)).toBeLessThan(longestStep)
        expect(measure(body.right, last.right)).toBeLessThan(longestStep)
        expect(measure(pelvis, last.pose.pelvis)).toBeLessThan(longestStep)
        expect(body.moon.middle.x).toBeLessThan(
          story.width - SCENE_BUTTON_RADIUS,
        )

        for (const place of [body.left, body.right, body.pose.neck]) {
          expect(place.x).toBeGreaterThan(0)
          expect(place.x).toBeLessThan(story.width)
          expect(place.y).toBeGreaterThan(0)
          expect(place.y).toBeLessThan(story.height)
        }

        last = body
      }
    })

    test('both pages are there before the first sound', function waitsForThePages() {
      expect(firstClap).toBeGreaterThan(PAGES_ARE_OPEN_AT)
    })
  },
)
