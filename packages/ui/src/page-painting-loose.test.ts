import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import type { PagePart, PartBox } from './page-painting'
import {
  type LooseNotes,
  narrowNotes,
  noteCard,
  noteContent,
} from './page-painting-loose'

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

test('a card that its list hides completely erases nothing on the page', function erasesNothing() {
  const list = { left: 20, top: 100, width: 200, height: 100 }
  const letter = { left: 20, top: 210, width: 8, height: 16 }
  const notes = narrowNotes(startNotes(), list, 0)
  const clearRect = vi.fn()

  notes.parts.push({ box: letter })
  noteCard(
    {
      box: { left: 20, top: 240, width: 200, height: 100 },
      style: { backgroundColor: 'rgb(255, 255, 255)' },
      brush: { globalAlpha: 1, clearRect },
    },
    { corner: 0, border: 0 },
    notes,
  )

  expect(clearRect).not.toHaveBeenCalled()
  expect(listBoxes(notes)).toEqual([letter])
})

// A text of 40 letters a line. Each letter is 8 wide and 16 high.
function openText(textContent: string) {
  let start = 0
  let end = 0
  let measuredTexts = 0

  function listLines() {
    const firstLine = Math.floor(start / 40)
    const lastLine = Math.floor((end - 1) / 40)

    return [...Array(lastLine - firstLine + 1).keys()].map(
      function measureLine(order) {
        const line = firstLine + order
        const lineStart = Math.max(start, line * 40)
        const lineEnd = Math.min(end, line * 40 + 40)

        return {
          left: (lineStart - line * 40) * 8,
          top: line * 16,
          width: (lineEnd - lineStart) * 8,
          height: 16,
        }
      },
    )
  }

  vi.stubGlobal('document', {
    createRange() {
      return {
        setStart(_text: unknown, place: number) {
          start = place
        },

        setEnd(_text: unknown, place: number) {
          end = place
        },

        getClientRects: listLines,

        getBoundingClientRect() {
          const lines = listLines()
          const [firstLine = WINDOW] = lines

          measuredTexts += 1

          if (lines.length == 1) {
            return firstLine
          }

          const height = lines.length * 16

          return { left: 0, top: firstLine.top, width: 320, height }
        },
      }
    },
  })

  return {
    text: { nodeType: 3, textContent } as PagePart,

    countMeasuredTexts() {
      return measuredTexts
    },
  }
}

const PARAGRAPH = { localName: 'p' } as PagePart

test('of a very long article only the letters on the screen are measured', function skipsHiddenText() {
  const { text, countMeasuredTexts } = openText('a'.repeat(200000))
  const notes = startNotes()

  noteContent(PARAGRAPH, [text], notes)

  const seenLines = Math.ceil(WINDOW.height / 16)

  expect(notes.parts).toHaveLength(seenLines * 40)
  expect(countMeasuredTexts()).toBeLessThan(5000)
})

test('a very full page falls in letters first, and the rest line by line', function limitsLetters() {
  const { text } = openText('a'.repeat(6000))
  const highScreen = { ...WINDOW, height: 5000 }
  const notes = { ...startNotes(), seenBox: highScreen }

  noteContent(PARAGRAPH, [text], notes)

  const lines = notes.parts.filter(function isWholeLine({ box }) {
    return box.width == 320
  })

  expect(notes.parts).toHaveLength(3000 + 75)
  expect(lines).toHaveLength(75)
})

test('only the part of a card that is seen falls, with the round corners it is seen with', function cutsAtList() {
  const list = { left: 20, top: 100, width: 200, height: 100 }
  const notes = narrowNotes(startNotes(), list, 12)

  putCard({ left: 20, top: 60, width: 200, height: 200 }, notes)
  putCard({ left: 20, top: 400, width: 200, height: 100 }, notes)

  expect(listBoxes(notes)).toEqual([list])
  expect(notes.parts[0]?.card?.corner).toBe(12)
})
