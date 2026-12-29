import type { PageBrush, PagePart, PartBox } from './page-painting'
import type { LoosePart } from './theme-scene'

// Where the loose parts go, and the box outside of which nobody sees them.
export interface LooseNotes {
  parts: LoosePart[]
  seenBox: PartBox
  seenCorner: number
}

interface CardOnPage {
  box: PartBox
  style: Record<string, string>
  brush: Pick<PageBrush, 'globalAlpha' | 'clearRect'>
}

interface TextRange {
  setStart: (text: PagePart, place: number) => void
  setEnd: (text: PagePart, place: number) => void
  getBoundingClientRect: () => PartBox
}

declare const document: { createRange: () => TextRange }

// A card without anything on it. One that nobody sees through also hides what
// lies below it, such as the page below a bar that stays at the top.
export function noteCard(
  { box, style, brush }: CardOnPage,
  { corner, border }: { corner: number; border: number },
  notes: LooseNotes,
) {
  const seenCard = findCommonBox(box, notes.seenBox)
  const fill = style['backgroundColor'] ?? 'transparent'
  const isSolid = fill.startsWith('rgb(') && brush.globalAlpha == 1
  const isClear = fill.startsWith('rgba(') && fill.endsWith(', 0)')

  if (isSolid) {
    const { left, top, width, height } = seenCard

    brush.clearRect(left, top, width, height)
    forgetPartsBelow(seenCard, notes.parts)
  }

  const isSeen = isClear == false || border > 0

  if (isSeen && isEmpty(seenCard) == false && isGround(box) == false) {
    notes.parts.push({
      box: seenCard,
      card: {
        fill,
        border: style['borderTopColor'] ?? 'transparent',
        borderWidth: border,
        corner: findSeenCorner(box, corner, notes),
        opacity: brush.globalAlpha,
      },
    })
  }
}

// What sticks out of a box that hides it isn't seen, however deep it lies.
export function narrowNotes(
  notes: LooseNotes,
  box: PartBox,
  corner: number,
): LooseNotes {
  return {
    parts: notes.parts,
    seenBox: findCommonBox(notes.seenBox, box),
    seenCorner: findSeenCorner(box, corner, notes),
  }
}

// A box that fills a round one has its round corners too.
function findSeenCorner(
  box: PartBox,
  corner: number,
  { seenBox, seenCorner }: LooseNotes,
): number {
  if (isCoveredBy(seenBox, box)) {
    return Math.max(corner, seenCorner)
  }

  return corner
}

// The letters of a part, or the part itself when it's a sign, a picture or a field.
export function noteContent(
  part: PagePart,
  children: readonly PagePart[],
  notes: LooseNotes,
) {
  if (PARTS_IN_ONE_PIECE.includes(part.localName)) {
    notePiece(part.getBoundingClientRect(), notes)
  }

  for (const child of children) {
    if (child.nodeType == TEXT_NODE) {
      noteLetters(child, notes)
    }
  }
}

function noteLetters(text: PagePart, notes: LooseNotes) {
  const range = document.createRange()
  let place = 0

  // Some signs, such as emojis, take more than one place in a text.
  for (const letter of text.textContent ?? '') {
    const letterEnd = place + letter.length

    if (letter.trim() != '') {
      range.setStart(text, place)
      range.setEnd(text, letterEnd)
      notePiece(range.getBoundingClientRect(), notes)
    }

    place = letterEnd
  }
}

function notePiece(box: PartBox, { parts, seenBox }: LooseNotes) {
  const seenPiece = findCommonBox(box, seenBox)

  if (isEmpty(seenPiece) == false) {
    parts.push({ box: seenPiece })
  }
}

export function findCommonBox(first: PartBox, second: PartBox): PartBox {
  const left = Math.max(first.left, second.left)
  const top = Math.max(first.top, second.top)
  const right = Math.min(first.left + first.width, second.left + second.width)
  const bottom = Math.min(first.top + first.height, second.top + second.height)

  return { left, top, width: right - left, height: bottom - top }
}

function isEmpty({ width, height }: PartBox): boolean {
  return width <= 0 || height <= 0
}

// As large as the window: what everything lies on. It can't fall.
function isGround({ width, height }: PartBox): boolean {
  return (
    width > window.innerWidth * GROUND_SHARE &&
    height > window.innerHeight * GROUND_SHARE
  )
}

function forgetPartsBelow(cover: PartBox, parts: LoosePart[]) {
  const partsStillSeen = parts.filter(function sticksOut({ box }) {
    return isCoveredBy(box, cover) == false
  })

  parts.splice(0, parts.length, ...partsStillSeen)
}

function isCoveredBy(box: PartBox, cover: PartBox): boolean {
  const { width, height } = findCommonBox(box, cover)

  return width >= box.width - 1 && height >= box.height - 1
}

declare const window: { innerWidth: number; innerHeight: number }

const TEXT_NODE = 3
const GROUND_SHARE = 0.85

const PARTS_IN_ONE_PIECE = [
  'svg',
  'img',
  'canvas',
  'video',
  'input',
  'textarea',
]
