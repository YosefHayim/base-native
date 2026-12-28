import { describe, expect, test } from 'vitest'

import {
  closesDetail,
  hasRoomForBoth,
  limitListWidth,
  pullToMiddle,
  readDividerPercent,
  readDraggedWidth,
  readKeyWidth,
} from './split-view-sizes'

const tablet = { viewWidth: 1000, leastListWidth: 240, leastDetailWidth: 320 }

function needsRoomForBoth() {
  expect(hasRoomForBoth(tablet)).toBe(true)
  expect(hasRoomForBoth({ ...tablet, viewWidth: 560 })).toBe(true)
  expect(hasRoomForBoth({ ...tablet, viewWidth: 559 })).toBe(false)
}

function keepsBothReadable() {
  expect(limitListWidth(100, tablet)).toBe(240)
  expect(limitListWidth(900, tablet)).toBe(680)
  expect(limitListWidth(400, tablet)).toBe(400)
}

function followsTheFinger() {
  const drag = { startWidth: 300, movedRight: 40 }

  expect(readDraggedWidth({ ...drag, isRightToLeft: false })).toBe(340)
  expect(readDraggedWidth({ ...drag, isRightToLeft: true })).toBe(260)
}

function findsTheFold() {
  expect(pullToMiddle(490, 1000)).toBe(500)
  expect(pullToMiddle(512, 1000)).toBe(500)
  expect(pullToMiddle(470, 1000)).toBe(470)
}

function movesWithKeys() {
  const place = { listWidth: 300, isRightToLeft: false }

  expect(readKeyWidth({ ...place, key: 'ArrowRight' })).toBe(316)
  expect(readKeyWidth({ ...place, key: 'ArrowLeft' })).toBe(284)
  expect(
    readKeyWidth({ key: 'ArrowRight', listWidth: 300, isRightToLeft: true }),
  ).toBe(284)
  expect(readKeyWidth({ ...place, key: 'a' })).toBeNull()

  const widest = limitListWidth(
    readKeyWidth({ ...place, key: 'End' }) ?? 0,
    tablet,
  )

  expect(widest).toBe(680)
}

function saysWhereTheDividerIs() {
  expect(readDividerPercent(240, tablet)).toBe(0)
  expect(readDividerPercent(460, tablet)).toBe(50)
  expect(readDividerPercent(680, tablet)).toBe(100)
}

function closesOnlyWhenMeant() {
  expect(closesDetail({ movedShare: 0.5, speed: 0 })).toBe(true)
  expect(closesDetail({ movedShare: 0.2, speed: 0 })).toBe(false)
  expect(closesDetail({ movedShare: 0.1, speed: 1 })).toBe(true)
  expect(closesDetail({ movedShare: 0.6, speed: -1 })).toBe(false)
}

describe('split view', function describeSplitView() {
  test('stands side by side only with room for both', needsRoomForBoth)
  test('neither side gets narrower than its least width', keepsBothReadable)
  test('the divider follows the finger in both directions', followsTheFinger)
  test('the divider settles on the fold in the middle', findsTheFold)
  test('arrow keys, Home and End move the divider', movesWithKeys)
  test('a screen reader hears how wide the list is', saysWhereTheDividerIs)
  test('a swipe closes the detail only when it is meant', closesOnlyWhenMeant)
})
