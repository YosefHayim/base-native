import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import type { PartBox } from './page-painting'
import { type LooseNotes, narrowNotes, noteCard } from './page-painting-loose'

const WINDOW: PartBox = { left: 0, top: 0, width: 390, height: 844 }

function startNotes(): LooseNotes {
  return { parts: [], seenBox: WINDOW, seenCorner: 0 }
}

function putCard(
  box: PartBox,
  notes: LooseNotes,
  { fill = 'rgb(255, 255, 255)', corner = 0 } = {},
) {
  const brush = { globalAlpha: 1, clearRect() {} }
  const style = { backgroundColor: fill }

  noteCard({ box, style, brush }, { corner, border: 0 }, notes)
}

function listBoxes({ parts }: LooseNotes): PartBox[] {
  return parts.map(function readBox({ box }) {
    return box
  })
}

beforeEach(function openWindow() {
  vi.stubGlobal('window', { innerWidth: 390, innerHeight: 844 })
})

afterEach(function closeWindow() {
  vi.unstubAllGlobals()
})

test('what lies hidden below a bar does not fall', function forgetsHiddenParts() {
  const notes = startNotes()
  const bar = { left: 0, top: 0, width: 390, height: 60 }
  const seenCard = { left: 20, top: 50, width: 100, height: 40 }

  putCard({ left: 20, top: 10, width: 100, height: 40 }, notes)
  putCard(seenCard, notes)
  putCard(bar, notes)

  expect(listBoxes(notes)).toEqual([seenCard, bar])
})

test('a see-through bar hides nothing', function keepsPartsBelowGlass() {
  const notes = startNotes()
  const card = { left: 20, top: 10, width: 100, height: 40 }
  const bar = { left: 0, top: 0, width: 390, height: 60 }

  putCard(card, notes)
  putCard(bar, notes, { fill: 'rgba(255, 255, 255, 0.5)' })

  expect(listBoxes(notes)).toEqual([card, bar])
})

test('the ground of the page stays, and so does a box without a color', function keepsGround() {
  const notes = startNotes()

  putCard(WINDOW, notes)
  putCard({ left: 20, top: 10, width: 100, height: 40 }, notes, {
    fill: 'rgba(0, 0, 0, 0)',
  })

  expect(notes.parts).toEqual([])
})

test('only the part of a card that is seen falls, with the round corners it is seen with', function cutsAtList() {
  const list = { left: 20, top: 100, width: 200, height: 100 }
  const notes = narrowNotes(startNotes(), list, 12)

  putCard({ left: 20, top: 60, width: 200, height: 200 }, notes)
  putCard({ left: 20, top: 400, width: 200, height: 100 }, notes)

  expect(listBoxes(notes)).toEqual([list])
  expect(notes.parts[0]?.card?.corner).toBe(12)
})
