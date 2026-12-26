import { describe, expect, test } from 'vitest'

import { pickTooltipOrigin } from './tooltip'

const PHONE = { width: 390, height: 800 }
const NOTE = { width: 200, height: 30 }
const SCREEN_ROOM = 8
const SIDE_OFFSET = 8

function placeNote(
  side: 'top' | 'right' | 'bottom' | 'left',
  left: number,
  top: number,
) {
  return pickTooltipOrigin({
    side,
    sideOffset: SIDE_OFFSET,
    triggerFrame: { left, top, width: 40, height: 20 },
    cardSize: NOTE,
    windowSize: PHONE,
  })
}

function centersTheNoteAboveItsTrigger() {
  const origin = placeNote('top', 180, 400)

  expect(origin).toEqual({ left: 100, top: 362 })
}

function keepsRoomOnTheLeft() {
  const origin = placeNote('top', 10, 400)

  expect(origin.left).toBe(SCREEN_ROOM)
}

function keepsRoomOnTheRight() {
  const origin = placeNote('bottom', 340, 400)

  expect(origin.left).toBe(PHONE.width - NOTE.width - SCREEN_ROOM)
}

function keepsRoomAtTheTop() {
  const origin = placeNote('top', 180, 10)

  expect(origin.top).toBe(SCREEN_ROOM)
}

function keepsRoomAtTheBottom() {
  const origin = placeNote('right', 40, 790)

  expect(origin.top).toBe(PHONE.height - NOTE.height - SCREEN_ROOM)
}

describe('tooltip stays on the screen', function describeTooltipPlace() {
  test('centers the note above its trigger', centersTheNoteAboveItsTrigger)
  test('keeps 8 px of room on the left', keepsRoomOnTheLeft)
  test('keeps 8 px of room on the right', keepsRoomOnTheRight)
  test('keeps 8 px of room at the top', keepsRoomAtTheTop)
  test('keeps 8 px of room at the bottom', keepsRoomAtTheBottom)
})
