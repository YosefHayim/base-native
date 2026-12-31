import { expect, test } from 'vitest'

import {
  dropPiece,
  isInside,
  listDoors,
  listFallingPieces,
} from './samurai-cuts'
import { findSwordHand, poseSamurai } from './samurai-figure'
import { samuraiScene } from './samurai-scene'
import {
  pickSamuraiStory,
  placeSamurai,
  STORY_TO_DARK,
  STORY_TO_LIGHT,
} from './samurai-story'
import { findStickJoints } from './stick-figure'
import {
  type PlacedSceneMoment,
  RESTING_PROMISE,
} from './theme-scene/theme-scene'

const SCREENS = [
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 844, button: { x: 354, y: 700 } },
  { width: 1440, height: 900, button: { x: 1404, y: 36 } },
]
const PICTURES_PER_SECOND = 60

function listMoments(isGettingDark: boolean): number[] {
  const { end } = pickSamuraiStory(isGettingDark)

  return [...Array(Math.floor(end * PICTURES_PER_SECOND)).keys()].map(
    function toSeconds(picture) {
      return picture / PICTURES_PER_SECOND
    },
  )
}

function describeMoment(
  screen: (typeof SCREENS)[number],
  isGettingDark: boolean,
  seconds: number,
): PlacedSceneMoment {
  return {
    ...screen,
    isGettingDark,
    isMirrored: false,
    promise: RESTING_PROMISE,
    action: {
      kind: 'pressed',
      time: seconds / pickSamuraiStory(isGettingDark).end,
    },
  }
}

test('the right hand never lets go of the sword', function holdsSword() {
  for (const screen of SCREENS) {
    for (const isGettingDark of [true, false]) {
      for (const seconds of listMoments(isGettingDark)) {
        const story = pickSamuraiStory(isGettingDark)
        const samurai = placeSamurai(seconds, story, screen)

        if (samurai != null) {
          const grip = findSwordHand(samurai)
          const hand = findStickJoints(poseSamurai(samurai)).rightArm.end
          const gap = Math.hypot(hand.x - grip.x, hand.y - grip.y)

          expect(gap / samurai.scale, `${seconds}`).toBeLessThan(1)
        }
      }
    }
  }
})

test('he never jumps from one place to another', function movesSmoothly() {
  for (const screen of SCREENS) {
    const farthestStep = Math.hypot(screen.width, screen.height) * 0.2

    for (const isGettingDark of [true, false]) {
      const story = pickSamuraiStory(isGettingDark)
      const places = listMoments(isGettingDark)
        .map(function place(seconds) {
          return placeSamurai(seconds, story, screen)
        })
        .filter(function isSeen(samurai) {
          return samurai != null
        })

      for (const [order, samurai] of places.entries()) {
        const before = places[order - 1] ?? samurai
        const step = Math.hypot(
          samurai.pelvis.x - before.pelvis.x,
          samurai.pelvis.y - before.pelvis.y,
        )

        expect(step).toBeLessThan(farthestStep)
      }
    }
  }
})

test('nothing happens to the page until every cut is made', function holdsStill() {
  for (const screen of SCREENS) {
    for (const story of [STORY_TO_DARK, STORY_TO_LIGHT]) {
      const isGettingDark = story == STORY_TO_DARK
      const lastStrike = Math.max(
        ...story.strikes.map(function readEnd({ end }) {
          return end
        }),
      )

      for (const seconds of listMoments(isGettingDark)) {
        const moment = describeMoment(screen, isGettingDark, seconds)
        const { pieces } = samuraiScene.draw(moment)

        if (seconds <= lastStrike + 0.2) {
          expect(pieces).toEqual([{ page: 'old' }])
        }
      }
    }
  }
})

test('the cut pieces cover the whole page, and no place twice', function coversPage() {
  for (const screen of SCREENS) {
    const pieces = listFallingPieces(screen)

    for (const across of [0.02, 0.21, 0.43, 0.66, 0.97]) {
      for (const down of [0.02, 0.24, 0.47, 0.71, 0.98]) {
        const place = { x: screen.width * across, y: screen.height * down }
        const piecesHere = pieces.filter(function hasPlace({ outline }) {
          return isInside(outline, place)
        })
        const doorsHere = listDoors(screen).filter(function hasPlace({ box }) {
          const isAcross = place.x > box.left && place.x < box.left + box.width
          const isDown = place.y > box.top && place.y < box.top + box.height

          return isAcross && isDown
        })

        expect(piecesHere).toHaveLength(1)
        expect(doorsHere).toHaveLength(1)
      }
    }
  }
})

test('the last piece falls with the click of the sword', function fallsWithClick() {
  for (const screen of SCREENS) {
    const pieces = listFallingPieces(screen)
    const lastFall = Math.max(
      ...pieces.map(function readFall({ fallsAt }) {
        return fallsAt
      }),
    )

    expect(lastFall).toBe(STORY_TO_DARK.click)
  }
})

test('every piece has left the screen before it disappears', function leavesScreen() {
  for (const screen of SCREENS) {
    for (const piece of listFallingPieces(screen)) {
      const { board } = dropPiece(piece, piece.goneAt, screen)
      const highestCorner = Math.min(
        ...piece.outline.map(function findHeight(corner) {
          const angle = ((board?.angle ?? 0) * Math.PI) / 180
          const across = corner.x - (board?.pin.x ?? 0)
          const down = corner.y - (board?.pin.y ?? 0)

          return (
            (board?.pin.y ?? 0) +
            (board?.y ?? 0) +
            across * Math.sin(angle) +
            down * Math.cos(angle)
          )
        }),
      )

      expect(highestCorner).toBeGreaterThan(screen.height)
    }
  }
})
