import { describe, expect, test } from 'vitest'

import { placeButtonNote } from './button-note-places'
import { type MeasuredView, readRoomEdges } from './button-note-room-places'

const shortNote = { noteWidth: 100, noteHeight: 24 }
const openPage = { roomAbove: 400, roomBelow: 400 }

function standsBesideTheButton() {
  const place = placeButtonNote({
    ...shortNote,
    ...openPage,
    buttonWidth: 150,
    roomAtStart: 0,
    roomAtEnd: 120,
  })

  expect(place).toEqual({ side: 'beside', shift: 158 })
}

function goesBelowWithoutRoom() {
  const place = placeButtonNote({
    ...shortNote,
    ...openPage,
    buttonWidth: 340,
    roomAtStart: 0,
    roomAtEnd: 10,
  })

  expect(place).toEqual({ side: 'below', shift: 0 })
}

function staysOnTheScreen() {
  const place = placeButtonNote({
    ...openPage,
    noteWidth: 200,
    noteHeight: 24,
    buttonWidth: 40,
    roomAtStart: 250,
    roomAtEnd: 0,
  })

  expect(place).toEqual({ side: 'below', shift: -160 })
}

function goesAboveAtTheEndOfACard() {
  const place = placeButtonNote({
    ...shortNote,
    buttonWidth: 340,
    roomAtStart: 0,
    roomAtEnd: 10,
    roomAbove: 80,
    roomBelow: 16,
  })

  expect(place).toEqual({ side: 'above', shift: 0 })
}

interface PlacedView {
  frame: { left: number; right: number; top: number; bottom: number }
  parent: MeasuredView | null
}

function createView({ frame, parent }: PlacedView): MeasuredView {
  return {
    parentElement: parent,
    getBoundingClientRect() {
      return frame
    },
  }
}

// The phone: a card with 16 of space around a column that ends at the button.
function findsTheCardOnAPhone() {
  const cardFrame = { left: 16, right: 374, top: 100, bottom: 260 }
  const card = createView({ frame: cardFrame, parent: null })
  const column = createView({
    frame: { left: 32, right: 358, top: 116, bottom: 244 },
    parent: card,
  })
  const button = createView({
    frame: { left: 32, right: 358, top: 200, bottom: 244 },
    parent: column,
  })

  expect(readRoomEdges({ button, noteWidth: 100, screenWidth: 390 })).toEqual(
    cardFrame,
  )
}

describe('the note of a button', function describeNote() {
  test('stands beside the button where there is room', standsBesideTheButton)
  test('goes below a button as wide as the screen', goesBelowWithoutRoom)
  test('never leaves the screen at the end', staysOnTheScreen)
  test('goes above where a card would cut it off', goesAboveAtTheEndOfACard)
  test('sees the edges of a card on a phone', findsTheCardOnAPhone)
})
