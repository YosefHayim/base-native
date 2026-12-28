import { expect, test } from 'vitest'

import { poseDiscJockey } from './disc-jockey'
import { layRecord } from './record-deck'
import {
  findHandOnRecord,
  pickRecordStory,
  placeDiscJockey,
  placeRecord,
  RECORD_TO_DARK,
  RECORD_TO_LIGHT,
} from './record-story'
import { findStickJoints } from './stick-figure'

const SCREENS = [
  { width: 320, height: 568, button: { x: 284, y: 36 } },
  { width: 390, height: 844, button: { x: 354, y: 700 } },
  { width: 1440, height: 900, button: { x: 1404, y: 36 } },
]
const PICTURES_PER_SECOND = 60

function listMoments(isGettingDark: boolean): number[] {
  const { end } = pickRecordStory(isGettingDark)

  return [...Array(Math.floor(end * PICTURES_PER_SECOND)).keys()].map(
    function toSeconds(picture) {
      return picture / PICTURES_PER_SECOND
    },
  )
}

test('his hand never slips on the record while he holds it', function holdsRecord() {
  for (const screen of SCREENS) {
    for (const isGettingDark of [true, false]) {
      const story = pickRecordStory(isGettingDark)

      for (const seconds of listMoments(isGettingDark)) {
        const isHolding = story.holds.some(function isNow({ from, to }) {
          return seconds >= from && seconds <= to
        })
        const discJockey = placeDiscJockey(seconds, story, screen)

        if (isHolding && discJockey != null) {
          const { place } = findHandOnRecord(seconds, story, screen)
          const hand = findStickJoints(poseDiscJockey(discJockey)).rightArm.end
          const gap = Math.hypot(hand.x - place.x, hand.y - place.y)

          expect(gap / discJockey.scale, `${seconds}`).toBeLessThan(1.5)
        }
      }
    }
  }
})

test('the page only turns while it is a round record on the screen', function hidesCorners() {
  for (const screen of SCREENS) {
    for (const isGettingDark of [true, false]) {
      const story = pickRecordStory(isGettingDark)

      for (const seconds of listMoments(isGettingDark)) {
        const record = placeRecord(seconds, story, screen)
        const isUpright =
          record.rotation % 360 == 0 && Number.isInteger(record.halfTurns)

        if (isUpright == false) {
          expect(record.roundness, `${seconds}`).toBe(1)
        }
      }
    }
  }
})

test('the record is half dark and half light while he scratches', function showsBoth() {
  for (const screen of SCREENS) {
    for (const seconds of [0.95, 1.1, 1.2, 1.3, 1.4, 1.5]) {
      const record = placeRecord(seconds, RECORD_TO_DARK, screen)
      const [lower, upper] = layRecord(record, screen)

      expect(record.rotation).toBeGreaterThan(150)
      expect(record.rotation).toBeLessThan(210)
      expect(lower?.page).not.toBe(upper?.page)
    }
  }
})

test('the record shows its other side only while it stands on its edge', function turnsOver() {
  for (const screen of SCREENS) {
    const pieces = listMoments(false).flatMap(function lay(seconds) {
      return layRecord(placeRecord(seconds, RECORD_TO_LIGHT, screen), screen)
    })
    const sides = new Set<string>()

    for (const [order, piece] of pieces.entries()) {
      const before = pieces[order - 1]

      sides.add(piece.page)

      if (before != null && before.page != piece.page) {
        expect(Math.abs(piece.board?.lean ?? 0)).toBeGreaterThan(60)
      }
    }

    expect(sides.size).toBe(2)
  }
})

test('nothing of the old page is left when the record grows back to a page', function leavesNothing() {
  for (const screen of SCREENS) {
    for (const isGettingDark of [true, false]) {
      const story = pickRecordStory(isGettingDark)

      for (const seconds of listMoments(isGettingDark)) {
        const record = placeRecord(seconds, story, screen)

        if (seconds > story.changesAt && record.roundness < 1) {
          const pages = layRecord(record, screen).map(function pickPage({
            page,
          }) {
            return page
          })

          expect(pages).toEqual(['new'])
        }
      }
    }
  }
})
