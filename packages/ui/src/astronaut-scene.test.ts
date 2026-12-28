import { describe, expect, test } from 'vitest'

import { layLine, placeShadow } from './astronaut-sky'
import {
  type EclipsePose,
  MOON_RADIUS,
  pickEclipseStory,
  placeOnScreen,
  poseAstronaut,
} from './astronaut-story'
import { SCENE_BUTTON_RADIUS } from './scene-button'
import { reachWithArms } from './skeleton-kid'
import { findBackpack } from './space-suit'
import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene'

const PICTURES_PER_SECOND = 120

const SCREENS: SceneScreen[] = [
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 844, button: { x: 195, y: 454 } },
  { width: 390, height: 844, button: { x: 352, y: 98 } },
  { width: 1440, height: 900, button: { x: 1400, y: 40 } },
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

function poseAt(story: OneStory, seconds: number): EclipsePose {
  return poseAstronaut({
    screen: story,
    isGettingDark: story.isGettingDark,
    seconds,
    lookingOut: 0,
    clockSeconds: 0,
  })
}

function findShadowAt(story: OneStory, seconds: number) {
  return placeShadow({
    screen: story,
    isGettingDark: story.isGettingDark,
    seconds,
    sun: poseAt(story, seconds).sun,
  })
}

function layLineAt(story: OneStory, seconds: number): Point[] {
  const pose = poseAt(story, seconds)
  const backpack = placeOnScreen(pose, findBackpack(pose.kid))

  return layLine(pose.sun, backpack, { length: pose.lineLength, seconds })
}

describe.each(STORIES)(
  'on $width x $height with the button at $button.x, getting dark: $isGettingDark',
  function describeStory(story) {
    const { touchesAt, letsGoAt, lineIsTightAt, shadowArrives, end } =
      pickEclipseStory(story.isGettingDark)

    test('it pushes the moon with both hands, and they stay at its edge', function pushesWithBothHands() {
      for (const seconds of listSeconds(touchesAt, letsGoAt)) {
        const pose = poseAt(story, seconds)
        const arms = reachWithArms(pose.kid)
        const palm = 2.3 * pose.kid.scale

        for (const hand of [arms.left.end, arms.right.end]) {
          const distance = measure(placeOnScreen(pose, hand), pose.moon)
          const fromEdge = distance - MOON_RADIUS * pose.moonSize

          expect(fromEdge, `${seconds}`).toBeGreaterThan(-palm)
          expect(fromEdge, `${seconds}`).toBeLessThan(palm * 1.6)
        }
      }
    })

    test('the moon hides the whole button in the dark, and none of it in the light', function hidesTheButton() {
      let coveredAt = 0.6
      let freeAt = 1.5

      if (story.isGettingDark) {
        coveredAt = 1.72
        freeAt = 1
      }

      const covered = poseAt(story, coveredAt)
      const free = poseAt(story, freeAt)

      expect(
        measure(covered.moon, covered.sun) + SCENE_BUTTON_RADIUS,
      ).toBeLessThan(MOON_RADIUS * covered.moonSize)

      expect(
        measure(free.moon, free.sun) - SCENE_BUTTON_RADIUS,
      ).toBeGreaterThan(MOON_RADIUS * free.moonSize)
    })

    test('on its way home the kid is behind the button before it reaches it', function neverHidesTheButton() {
      for (const seconds of listSeconds(lineIsTightAt, end)) {
        const pose = poseAt(story, seconds)
        const { neck, scale } = pose.kid
        const helmet = placeOnScreen(pose, {
          x: neck.x,
          y: neck.y - 13 * scale,
        })
        const gap =
          measure(helmet, pose.sun) - 17.6 * scale - SCENE_BUTTON_RADIUS

        if (pose.isBehindButton == false) {
          expect(gap, `${seconds}`).toBeGreaterThan(-8)
        }
      }
    })

    test('the edge of the shadow is at the button when the moon crosses it', function crossesWithTheMoon() {
      const crossesAt = shadowArrives.at(-1)?.[0] ?? 0
      const { sun, moon, moonSize } = poseAt(story, crossesAt)
      const { middle, radius } = findShadowAt(story, crossesAt)

      expect(measure(middle, sun)).toBeCloseTo(radius, 3)
      expect(measure(moon, sun)).toBeLessThan(MOON_RADIUS * moonSize * 4)
    })

    test('the shadow covers the whole page in the dark', function coversThePage() {
      let seconds = shadowArrives[0][0]

      if (story.isGettingDark) {
        seconds = 1.95
      }

      const { middle, radius } = findShadowAt(story, seconds)

      for (const x of [0, story.width]) {
        for (const y of [0, story.height]) {
          expect(measure(middle, { x, y })).toBeLessThan(radius)
        }
      }
    })

    test('the safety line is whole, never longer than it is, and tight when it stops the kid', function holdsTheKid() {
      for (const seconds of listSeconds(touchesAt, end - 0.1)) {
        const pose = poseAt(story, seconds)
        const line = layLineAt(story, seconds)
        const backpack = placeOnScreen(pose, findBackpack(pose.kid))

        expect(line[0]).toEqual(pose.sun)
        expect(measure(line.at(-1) ?? pose.sun, backpack)).toBeLessThan(0.001)
        expect(measure(pose.sun, backpack), `${seconds}`).toBeLessThan(
          pose.lineLength * 1.02,
        )
      }

      const tightLine = layLineAt(story, lineIsTightAt)
      const start = tightLine[0] ?? story.button
      const middle = tightLine[12] ?? story.button
      const stop = tightLine.at(-1) ?? story.button
      const straightMiddle = {
        x: (start.x + stop.x) / 2,
        y: (start.y + stop.y) / 2,
      }

      expect(measure(middle, straightMiddle)).toBeLessThan(0.5)
    })

    test('nothing has weight: it floats without a jump', function neverJumps() {
      let last = poseAt(story, 0)
      const longestStep = 9 * last.size

      for (const seconds of listSeconds(0, end)) {
        const pose = poseAt(story, seconds)

        expect(measure(pose.place, last.place), `${seconds}`).toBeLessThan(
          longestStep,
        )
        expect(measure(pose.sun, last.sun)).toBeLessThan(longestStep)
        expect(Math.abs(pose.turn - last.turn), `${seconds}`).toBeLessThan(8)
        last = pose
      }
    })

    test('the button is back at its place at the end', function comesBack() {
      expect(poseAt(story, 0).sun).toEqual(story.button)
      expect(poseAt(story, end).sun).toEqual(story.button)
    })
  },
)
