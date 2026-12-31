import { describe, expect, test } from 'vitest'

import { findArmLine, type OctopusArm, STEPS_TO_HEM } from './octopus-arms'
import { cutCloth } from './octopus-cloth'
import { gatherWithArms, spreadWithArms } from './octopus-scene'
import type { Point } from './spread-outlines'
import type { SceneScreen } from './theme-scene/theme-scene'

const SCREENS: SceneScreen[] = [
  { width: 390, height: 844, button: { x: 352, y: 98 } },
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 1440, height: 900, button: { x: 1400, y: 110 } },
  { width: 1440, height: 900, button: { x: 900, y: 600 } },
]

const SLIPPING_ARM = 5
const PICTURES_PER_SECOND = 120

function listSeconds(start: number, end: number): number[] {
  const pictures = Math.floor((end - start) * PICTURES_PER_SECOND)

  return [...Array(pictures).keys()].map(function findSecond(picture) {
    return start + picture / PICTURES_PER_SECOND
  })
}

function measure(first: Point, second: Point): number {
  return Math.hypot(first.x - second.x, first.y - second.y)
}

// The place where the arm starts to curl around the hem.
function findHoldingPlace(arm: OctopusArm, screen: SceneScreen): Point {
  const body = { ...screen.button, size: 1, curled: 0 }
  const place = findArmLine(arm, body, screen)[STEPS_TO_HEM]

  if (place == null) {
    throw new Error('This arm is all pulled in')
  }

  return place
}

function measureFromHem(
  { arms, pageLeftAtArms }: ReturnType<typeof gatherWithArms>,
  position: number,
  screen: SceneScreen,
): number {
  const arm = arms[position]

  if (arm == null) {
    throw new Error('An octopus has eight arms')
  }

  const holdingPlace = findHoldingPlace(arm, screen)
  const { outline } = cutCloth(pageLeftAtArms, screen)

  const distances = outline.map(function measureCorner(corner) {
    return measure(corner, holdingPlace)
  })

  return Math.min(...distances)
}

describe.each(SCREENS)(
  'on a screen of $width x $height',
  function onScreen(screen) {
    test('every arm is on the hem while it pulls the page in', function holdsWhilePulling() {
      for (const seconds of listSeconds(0.6, 0.82)) {
        const armsAtWork = gatherWithArms(seconds)

        for (const { position } of armsAtWork.arms) {
          const distance = measureFromHem(armsAtWork, position, screen)

          expect(distance, `arm ${position} at ${seconds}`).toBeLessThan(0.01)
        }
      }
    })

    test('every arm is on the hem while it spreads the page, but one loses it', function holdsWhileSpreading() {
      for (const seconds of listSeconds(0.55, 1.44)) {
        const armsAtWork = spreadWithArms(seconds)

        for (const { position } of armsAtWork.arms) {
          const hasSlipped = seconds > 0.86 && seconds < 1.12

          if (position == SLIPPING_ARM && hasSlipped) {
            continue
          }

          const distance = measureFromHem(armsAtWork, position, screen)

          expect(distance, `arm ${position} at ${seconds}`).toBeLessThan(0.01)
        }
      }
    })

    test('the slipped end of the page comes back to its arm', function losesTheHem() {
      const slipped = measureFromHem(spreadWithArms(0.98), SLIPPING_ARM, screen)
      const caught = measureFromHem(spreadWithArms(1.2), SLIPPING_ARM, screen)

      expect(slipped).toBeGreaterThan(40)
      expect(caught).toBeLessThan(0.01)
    })

    test('the page hangs out between two arms, so it never looks like a wing', function hangsOut() {
      for (const seconds of listSeconds(0.8, 0.88)) {
        const { arms, pageLeftAtArms } = gatherWithArms(seconds)
        const { outline } = cutCloth(pageLeftAtArms, screen)

        const grips = arms.map(function findPlace(arm) {
          return findHoldingPlace(arm, screen)
        })

        for (const [position, grip] of grips.entries()) {
          const nextGrip = grips[(position + 1) % grips.length] ?? grip
          const hangsOut = measureBesideLine(grip, nextGrip, outline)

          expect(
            hangsOut,
            `after arm ${position} at ${seconds}`,
          ).toBeGreaterThan(0)
        }
      }
    })

    test('the hem never jumps', function movesSmoothly() {
      const longestStep = 0.07 * Math.hypot(screen.width, screen.height)
      let lastOutline: Point[] | null = null

      for (const seconds of listSeconds(0.52, 0.97)) {
        const { pageLeftAtArms } = gatherWithArms(seconds)
        const { outline } = cutCloth(pageLeftAtArms, screen)

        for (const [place, corner] of outline.entries()) {
          const lastCorner = lastOutline?.[place] ?? corner

          expect(measure(corner, lastCorner), `${seconds}`).toBeLessThan(
            longestStep,
          )
        }

        lastOutline = outline
      }
    })
  },
)

test('the arms pull one after the other', function pullsInTurn() {
  const starts = [0, 1, 2, 3, 4, 5, 6, 7].map(function findStart(position) {
    return listSeconds(0.4, 0.9).find(function isPulling(seconds) {
      const pageLeft = gatherWithArms(seconds).pageLeftAtArms[position] ?? 1

      return pageLeft < 1
    })
  })

  expect(new Set(starts).size).toBe(8)
})

// How far the hem between two arms stands out from the straight line between them.
function measureBesideLine(
  grip: Point,
  nextGrip: Point,
  outline: readonly Point[],
): number {
  const length = measure(grip, nextGrip)

  const start = outline.findIndex(function isAtGrip(corner) {
    return measure(corner, grip) < 0.01
  })
  const end = outline.findIndex(function isAtNextGrip(corner) {
    return measure(corner, nextGrip) < 0.01
  })
  const steps = (end - start + outline.length) % outline.length
  const middle = outline[(start + Math.round(steps / 4)) % outline.length]

  if (middle == null) {
    return 0
  }

  const along = { x: nextGrip.x - grip.x, y: nextGrip.y - grip.y }

  return (
    (along.y * (middle.x - grip.x) - along.x * (middle.y - grip.y)) / length
  )
}
