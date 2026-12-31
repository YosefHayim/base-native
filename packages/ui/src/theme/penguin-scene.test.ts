import { describe, expect, test } from 'vitest'

import { findDrawingSize } from './figure-parts'
import { type Hem, readHem } from './penguin-cloth'
import {
  penguinScene,
  poseWaiter,
  pullWithHands,
  throwWithHands,
} from './penguin-scene'
import type { Point } from './spread-outlines'
import {
  drawScene,
  RESTING_PROMISE,
  type SceneMoment,
  type SceneScreen,
} from './theme-scene/theme-scene'

const SCREENS: SceneScreen[] = [
  { width: 390, height: 844, button: { x: 352, y: 98 } },
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 1440, height: 900, button: { x: 1400, y: 110 } },
  { width: 1440, height: 900, button: { x: 900, y: 600 } },
]

const PICTURES_PER_SECOND = 120

function listSeconds(start: number, end: number): number[] {
  const pictures = Math.floor((end - start) * PICTURES_PER_SECOND)

  return [...Array(pictures).keys()].map(function findSecond(picture) {
    return start + picture / PICTURES_PER_SECOND
  })
}

function describeMoment(
  screen: SceneScreen,
  isGettingDark: boolean,
  seconds: number,
): SceneMoment {
  let sceneSeconds = penguinScene.secondsToLight

  if (isGettingDark) {
    sceneSeconds = penguinScene.secondsToDark
  }

  return {
    ...screen,
    isGettingDark,
    promise: RESTING_PROMISE,
    action: { kind: 'pressed', time: seconds / sceneSeconds },
  }
}

// Where the tip of the near flipper is drawn on the screen.
function findFlipperTip(
  seconds: number,
  hands: Point,
  moment: SceneMoment,
): Point {
  const waiter = poseWaiter(seconds, hands, moment)

  if (waiter == null) {
    throw new Error('The penguin is behind the button')
  }

  const { figure, pose } = waiter
  const angle = (figure.lean * Math.PI) / 180
  const across = pose.nearHand.x * figure.size * figure.wide
  const down = pose.nearHand.y * figure.size * figure.high

  return {
    x: figure.x + across * Math.cos(angle) - down * Math.sin(angle),
    y: figure.y + across * Math.sin(angle) + down * Math.cos(angle),
  }
}

function measure(first: Point, second: Point): number {
  return Math.hypot(first.x - second.x, first.y - second.y)
}

describe.each(SCREENS)(
  'on a screen of $width x $height',
  function onScreen(screen) {
    test('his flipper is on the cloth until it flies out of his reach', function holdsWhilePulling() {
      let picturesWithCloth = 0

      for (const seconds of listSeconds(0.34, 0.86)) {
        const { hem, hands } = pullWithHands(seconds, screen)
        const moment = describeMoment(screen, true, seconds)
        const tip = findFlipperTip(seconds, hands, moment)
        const hemAtTip = readHem(hem, tip.y, screen.height)
        const isOutOfReach = hemAtTip > screen.button.x + 30

        if (isOutOfReach) {
          continue
        }

        picturesWithCloth += 1
        expect(tip.x, `${seconds}`).toBeGreaterThanOrEqual(hemAtTip)
      }

      expect(picturesWithCloth).toBeGreaterThan(25)
    })

    test('the hem is in his flippers until he throws it past them', function holdsWhileThrowing() {
      for (const seconds of listSeconds(0.29, 0.6)) {
        const { hem, hands } = throwWithHands(seconds, screen)
        const moment = describeMoment(screen, false, seconds)
        const tip = findFlipperTip(seconds, hands, moment)

        // One pixel, because the hem is a line of short straight pieces.
        expect(
          readHem(hem, tip.y, screen.height),
          `${seconds}`,
        ).toBeLessThanOrEqual(tip.x + 1)
      }

      const { hem, hands } = throwWithHands(0.33, screen)
      const hemInHands = readHem(hem, hands.y, screen.height)

      expect(Math.abs(hemInHands - hands.x)).toBeLessThan(1)
    })

    test('the hem and his flipper never jump', function movesSmoothly() {
      const longestStep = 0.1 * screen.width
      // A larger penguin takes larger steps.
      const longestReach = 30 * findDrawingSize(screen)

      for (const playPart of [pullWithHands, throwWithHands]) {
        const pictures = listSeconds(0.24, 1.3).map(function play(seconds) {
          return playPart(seconds, screen)
        })

        for (const [place, picture] of pictures.entries()) {
          const lastPicture = pictures[place - 1] ?? picture

          expect(measureLongestStep(picture.hem, lastPicture.hem)).toBeLessThan(
            longestStep,
          )
          expect(measure(picture.hands, lastPicture.hands)).toBeLessThan(
            longestReach,
          )
        }
      }
    })

    test('the page on the table trembles, stays and lies still again', function tremblesOnce() {
      const moves = listSeconds(0, 1.8).map(function readMove(seconds) {
        const moment = describeMoment(screen, true, seconds)
        const { pieces } = drawScene(penguinScene, moment)

        const table = pieces.find(function isTable({ page }) {
          return page == 'new'
        })

        return Math.abs(table?.board?.x ?? 0)
      })

      const longestMove = Math.max(...moves)

      expect(longestMove).toBeGreaterThan(3)
      expect(longestMove).toBeLessThan(10)
      expect(moves.at(-1)).toBe(0)
    })
  },
)

function measureLongestStep(hem: Hem, lastHem: Hem): number {
  const steps = hem.map(function measureStep(place, position) {
    return measure(place, lastHem[position] ?? place)
  })

  return Math.max(...steps)
}
