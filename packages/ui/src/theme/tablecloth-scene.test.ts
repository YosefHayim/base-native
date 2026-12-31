import { expect, test } from 'vitest'

import { findHat } from './magician-figure'
import {
  findTable,
  pickTableclothStory,
  placeFlyingHat,
  placeMagician,
  placeTower,
} from './tablecloth/story'
import { pullHem, unfoldCloth } from './tablecloth/tablecloth'
import { findTowerTop } from './tea-tower'

const SCREENS = [
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 844, button: { x: 354, y: 700 } },
  { width: 1440, height: 900, button: { x: 1404, y: 36 } },
]
const PICTURES_PER_SECOND = 60

function listMoments(isGettingDark: boolean): number[] {
  const { end } = pickTableclothStory(isGettingDark)

  return [...Array(Math.floor(end * PICTURES_PER_SECOND)).keys()].map(
    function toSeconds(picture) {
      return picture / PICTURES_PER_SECOND
    },
  )
}

test('what stands on the table stays there while the cloth goes', function staysStanding() {
  for (const screen of SCREENS) {
    for (const isGettingDark of [true, false]) {
      const story = pickTableclothStory(isGettingDark)
      const { towerX, ground } = findTable(screen)
      const whileClothMoves = listMoments(isGettingDark).filter(
        function isMoving(seconds) {
          return seconds >= story.cloth.start && seconds <= story.cloth.end
        },
      )

      expect(whileClothMoves.length).toBeGreaterThan(10)

      for (const seconds of whileClothMoves) {
        const tower = placeTower(seconds, story, screen)

        expect(tower.foot).toEqual({ x: towerX, y: ground })
        expect(tower.grown).toEqual([1, 1, 1])
      }
    }
  }
})

test('the tower sways so much that you worry, but it never falls', function swaysOnly() {
  for (const screen of SCREENS) {
    const story = pickTableclothStory(true)
    const { scale } = findTable(screen)
    const leans = listMoments(true).map(function measure(seconds) {
      const tower = placeTower(seconds, story, screen)

      return Math.abs(findTowerTop(tower).x - tower.foot.x) / scale
    })
    const upright = placeTower(1.7, story, screen)
    const farthest = Math.max(...leans)
    const halfOfItsFoot = 13

    expect(farthest).toBeGreaterThan(4)
    expect(farthest).toBeLessThan(halfOfItsFoot)
    expect(Math.abs(upright.lean)).toBeLessThan(0.02)
  }
})

test('the candle only burns at night', function burnsAtNight() {
  for (const screen of SCREENS) {
    for (const isGettingDark of [true, false]) {
      const story = pickTableclothStory(isGettingDark)
      const burningMoments = listMoments(isGettingDark).filter(
        function isBurning(seconds) {
          return placeTower(seconds, story, screen).flame > 0
        },
      )

      expect(burningMoments.length).toBeGreaterThan(10)

      for (const seconds of burningMoments) {
        const isNight = isGettingDark == seconds >= story.cloth.end

        expect(isNight, `${seconds}`).toBe(true)
      }
    }
  }
})

test('the hat never jumps, not even between the air and his head', function keepsHat() {
  for (const screen of SCREENS) {
    const farthestStep = Math.hypot(screen.width, screen.height) * 0.14

    for (const isGettingDark of [true, false]) {
      const story = pickTableclothStory(isGettingDark)
      const hats = listMoments(isGettingDark).map(function findIt(seconds) {
        const magician = placeMagician(seconds, story, screen)

        if (magician == null) {
          return placeFlyingHat(seconds, story, screen)
        }

        return findHat(magician)
      })

      for (const [order, hat] of hats.entries()) {
        const before = hats[order - 1] ?? hat
        const step = Math.hypot(hat.x - before.x, hat.y - before.y)

        expect(step, `${order / PICTURES_PER_SECOND}`).toBeLessThan(
          farthestStep,
        )
      }
    }
  }
})

test('the old page is gone when the cloth is', function leavesNothing() {
  for (const screen of SCREENS) {
    const { width, height } = screen
    const hands = { x: width * 0.4, y: height * 0.5 }
    const { points, direction } = pullHem(1, hands, screen)
    const lastCorner = -width * direction.x + height * direction.y

    for (const { x, y } of points) {
      const along = (x - width) * direction.x + y * direction.y

      expect(along).toBeGreaterThan(lastCorner)
    }

    const farthestCorner = Math.hypot(width, height)

    for (const { x, y } of unfoldCloth(1, hands, screen).outline) {
      const reach = Math.hypot(x - hands.x, y - hands.y)

      expect(reach).toBeGreaterThan(farthestCorner)
    }
  }
})
