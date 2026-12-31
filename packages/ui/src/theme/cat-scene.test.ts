import { describe, expect, test } from 'vitest'

import type { CatPose } from './cat-figure'
import { catScene } from './cat-scene'
import {
  findCat,
  findFlyingSign,
  SIGN_IN_WATER,
  SIGN_LEAVES,
  SUN_ON_HEAD,
} from './cat-story'
import { findDrawingSize } from './figure-parts'
import type { Point } from './spread-outlines'
import {
  drawScene,
  RESTING_PROMISE,
  type SceneMoment,
  type SceneScreen,
} from './theme-scene/theme-scene'

const SCREENS: SceneScreen[] = [
  { width: 390, height: 844, button: { x: 352, y: 98 } },
  { width: 320, height: 568, button: { x: 284, y: 32 } },
  { width: 1440, height: 900, button: { x: 1400, y: 32 } },
  { width: 1440, height: 900, button: { x: 900, y: 700 } },
]

const SIGN_RADIUS = 12

function describeMoment(
  screen: SceneScreen,
  isGettingDark: boolean,
  seconds: number,
): SceneMoment {
  let sceneSeconds = catScene.secondsToLight

  if (isGettingDark) {
    sceneSeconds = catScene.secondsToDark
  }

  return {
    ...screen,
    isGettingDark,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time: seconds / sceneSeconds },
  }
}

// From a place in the cat to the place on the screen.
function placeOnScreen({ x, y }: Point, { figure }: CatPose): Point {
  const angle = (figure.lean * Math.PI) / 180
  const across = x * figure.size * figure.wide
  const down = y * figure.size * figure.high

  return {
    x: figure.x + across * Math.cos(angle) - down * Math.sin(angle),
    y: figure.y + across * Math.sin(angle) + down * Math.cos(angle),
  }
}

function measure(first: Point | null, second: Point | null): number {
  if (first == null || second == null) {
    return Number.POSITIVE_INFINITY
  }

  return Math.hypot(first.x - second.x, first.y - second.y)
}

function listSeconds(from: number, until: number): number[] {
  const step = 1 / 120
  const count = Math.floor((until - from) / step)

  return [...Array(count + 1).keys()].map(function toSecond(place) {
    return from + place * step
  })
}

describe.each(SCREENS)(
  'on a screen of $width by $height',
  function onScreen(screen) {
    test('the sun leaves the button only with her paw on it', function pushesSun() {
      for (const seconds of listSeconds(0.27, 0.31)) {
        const moment = describeMoment(screen, true, seconds)

        expect(findFlyingSign(seconds, moment)).toBeNull()
      }

      for (const seconds of listSeconds(0.315, SIGN_LEAVES)) {
        const moment = describeMoment(screen, true, seconds)
        const cat = findCat(seconds, moment)
        const paw = placeOnScreen(cat.paw, cat)
        const sun = findFlyingSign(seconds, moment)

        expect(measure(paw, sun), `${seconds}`).toBeLessThan(SIGN_RADIUS)
      }
    })

    test('the tip of her tail knocks the moon down', function knocksMoon() {
      const moment = describeMoment(screen, false, SIGN_LEAVES)
      const cat = findCat(SIGN_LEAVES, moment)
      const tip = placeOnScreen(cat.tailTip, cat)
      const moon = findFlyingSign(SIGN_LEAVES, moment)

      expect(measure(tip, moon)).toBeLessThan(SIGN_RADIUS)
    })

    test('the night waits until the sun has fallen into it', function waitsForSun() {
      for (const seconds of listSeconds(0, SIGN_IN_WATER)) {
        const moment = describeMoment(screen, true, seconds)

        expect(drawScene(catScene, moment).pieces).toEqual([{ page: 'old' }])
      }

      const lastMoment = describeMoment(screen, true, SIGN_IN_WATER)
      const sun = findFlyingSign(SIGN_IN_WATER - 0.001, lastMoment)

      expect(sun?.y).toBeGreaterThan(screen.height - 10)
    })

    test('the night only rises, and starts below the page', function risesOnly() {
      let lastLevel = screen.height + 60

      for (const seconds of listSeconds(SIGN_IN_WATER + 0.001, 1.01)) {
        const moment = describeMoment(screen, true, seconds)
        const night = drawScene(catScene, moment).pieces.at(-1)
        const surface = night?.cut?.outline.slice(0, -2) ?? []
        const heights = surface.map(function readHeight({ y }) {
          return y
        })
        const level =
          heights.reduce(function add(sum, height) {
            return sum + height
          }, 0) / heights.length

        expect(level, `${seconds}`).toBeLessThan(lastLevel + 1)
        lastLevel = level
      }

      expect(lastLevel).toBeLessThan(0)
    })

    test('the sun lands between her ears', function landsOnHead() {
      const moment = describeMoment(screen, false, SUN_ON_HEAD)
      const cat = findCat(SUN_ON_HEAD, moment)
      const head = placeOnScreen({ x: 0, y: -74 }, cat)
      const sun = findFlyingSign(SUN_ON_HEAD, moment)

      expect(measure(head, sun)).toBeLessThan(6)
    })

    test('her ears stay on the page', function keepsHeadOnPage() {
      for (const isGettingDark of [true, false]) {
        for (const seconds of listSeconds(0, 1.9)) {
          const moment = describeMoment(screen, isGettingDark, seconds)
          const cat = findCat(seconds, moment)
          const ear = placeOnScreen({ x: 0, y: -69.5 }, cat)

          expect(ear.y, `${seconds}`).toBeGreaterThan(0)
        }
      }
    })

    test('neither the cat nor the sun jumps', function movesSmoothly() {
      // A larger cat takes larger steps.
      const longestStep = 25 * findDrawingSize(screen)

      for (const isGettingDark of [true, false]) {
        const story = listSeconds(0, 1.85)

        for (const seconds of story) {
          const now = describeMoment(screen, isGettingDark, seconds)
          const next = describeMoment(screen, isGettingDark, seconds + 1 / 120)
          const cat = findCat(seconds, now)
          const nextCat = findCat(seconds + 1 / 120, next)
          const sign = findFlyingSign(seconds, now) ?? screen.button
          const nextSign =
            findFlyingSign(seconds + 1 / 120, next) ?? screen.button
          const paw = placeOnScreen(cat.paw, cat)
          const nextPaw = placeOnScreen(nextCat.paw, nextCat)

          expect(measure(cat.figure, nextCat.figure)).toBeLessThan(longestStep)
          expect(measure(paw, nextPaw)).toBeLessThan(longestStep)
          expect(measure(sign, nextSign), `${seconds}`).toBeLessThan(
            screen.height * 0.08,
          )
        }
      }
    })
  },
)
