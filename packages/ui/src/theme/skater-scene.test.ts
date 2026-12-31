import { describe, expect, test } from 'vitest'

import { skaterScene } from './skater-scene'
import { findBear } from './skater-story'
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

const NIGHT_SECONDS = skaterScene.secondsToDark
const DAY_SECONDS = skaterScene.secondsToLight

function show(screen: SceneScreen, isGettingDark: boolean, seconds: number) {
  let sceneSeconds = DAY_SECONDS

  if (isGettingDark) {
    sceneSeconds = NIGHT_SECONDS
  }

  const moment: SceneMoment = {
    ...screen,
    isGettingDark,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time: seconds / sceneSeconds },
  }

  return { moment, picture: drawScene(skaterScene, moment) }
}

function findHalves(screen: SceneScreen, isGettingDark: boolean) {
  const { picture } = show(screen, isGettingDark, 0.6)
  const { picture: nightPicture } = show(screen, isGettingDark, 0.85)
  let pieces = picture.pieces

  if (isGettingDark) {
    pieces = nightPicture.pieces
  }

  const [, upperHalf, lowerHalf] = pieces

  return {
    upper: upperHalf?.cut?.outline ?? [],
    lower: lowerHalf?.cut?.outline ?? [],
  }
}

function measureToLine(point: Point, line: readonly Point[]): number {
  const distances = line.slice(1).map(function measureToPart(end, place) {
    const start = line[place] ?? end
    const partX = end.x - start.x
    const partY = end.y - start.y
    const along =
      ((point.x - start.x) * partX + (point.y - start.y) * partY) /
      (partX ** 2 + partY ** 2 || 1)
    const share = Math.min(Math.max(along, 0), 1)

    return Math.hypot(
      point.x - start.x - partX * share,
      point.y - start.y - partY * share,
    )
  })

  return Math.min(...distances)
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
    test('the skate stays on the cut while the bear cuts the page', function cutsWithSkate() {
      // The first two corners of the upper half are corners of the page.
      const cutLine = findHalves(screen, true).upper.slice(2)

      for (const seconds of listSeconds(0.24, 0.68)) {
        const { moment } = show(screen, true, seconds)
        const { pose } = findBear(seconds, moment)

        expect(measureToLine(pose, cutLine), `${seconds}`).toBeLessThan(0.5)
      }
    })

    test('the cut never runs ahead of the skate', function seamEndsAtSkate() {
      for (const seconds of listSeconds(0.3, 0.66)) {
        const { moment, picture } = show(screen, true, seconds)
        const { pose } = findBear(seconds, moment)
        const seam = picture.art[0]?.shapes[0]?.path ?? ''
        const [seamX = 0, seamY = 0] = (seam.split('L').at(-1) ?? '')
          .split(' ')
          .map(Number)

        expect(Math.hypot(pose.x - seamX, pose.y - seamY)).toBeLessThan(0.5)
      }
    })

    test('the skate stays on the seam while it shuts the page again', function shutsWithSkate() {
      const cutLine = findHalves(screen, false).upper.slice(2)

      for (const seconds of listSeconds(0.72, 1.41)) {
        const { moment } = show(screen, false, seconds)
        const { pose } = findBear(seconds, moment)

        expect(measureToLine(pose, cutLine), `${seconds}`).toBeLessThan(0.5)
      }
    })

    test('both halves have exactly the same edge', function sharesOneEdge() {
      for (const isGettingDark of [true, false]) {
        const { upper, lower } = findHalves(screen, isGettingDark)

        expect(upper.length).toBeGreaterThan(50)
        expect(upper.slice(2)).toEqual(lower.slice(0, -2))
      }
    })

    test('the straight cut of a phone stays inside each half', function staysInside() {
      const { picture } = show(screen, true, 0.85)
      const [, ...halves] = picture.pieces

      expect(halves.length).toBe(2)

      for (const { cut } of halves) {
        const phoneCut = cut?.phoneCut

        if (phoneCut?.kind != 'line') {
          throw new Error('A half is cut along a line.')
        }

        const { through, arrow } = phoneCut
        const cutLine = findHalves(screen, true).upper.slice(2)

        for (const point of cutLine) {
          const inside =
            (point.x - through.x) * arrow.x + (point.y - through.y) * arrow.y

          expect(inside).toBeLessThan(0.01)
        }
      }
    })

    test('the page only comes apart when the cut is through', function waitsForCut() {
      for (const seconds of listSeconds(0, 0.67)) {
        const { picture } = show(screen, true, seconds)

        expect(picture.pieces).toEqual([{ page: 'old' }])
      }
    })

    test('the bear moves without a jump', function movesSmoothly() {
      // From here it's off the screen, and comes back at the other place.
      const outside = [0.86, 0.93]

      for (const isGettingDark of [true, false]) {
        const [leaves = 0, returns = 0] = outside
        let before: Point | null = null

        for (const seconds of listSeconds(0, 1.9)) {
          const { moment } = show(screen, isGettingDark, seconds)
          const { pose } = findBear(seconds, moment)
          const isOutside = seconds > leaves - 0.01 && seconds < returns

          if (
            before != null &&
            (isOutside == false || isGettingDark == false)
          ) {
            const step = Math.hypot(pose.x - before.x, pose.y - before.y)

            expect(step, `${seconds}`).toBeLessThan(screen.width * 0.09)
          }

          before = pose
        }
      }
    })
  },
)
