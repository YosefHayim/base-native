export type CellAlign = 'start' | 'end'

interface CellText {
  text: string
  cells: number
  align: CellAlign
}

interface TextPlace {
  align: CellAlign
  isTextRightToLeft: boolean
  isBoardRightToLeft: boolean
}

const BLANK = ' '

// Every cell carries the same drum of flaps and can only turn it forward. The
// small signs come last, so a letter thins out before its cell turns blank.
const DRUM = Array.from(' 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:+.-')
const MOST_FLIPS = 6

const FIRST_RIGHT_TO_LEFT_LETTER = '\u0590'
const LAST_RIGHT_TO_LEFT_LETTER = '\u08ff'

// A far letter is not reached one by one: the cell jumps ahead and turns the
// last few flaps, so no word takes long to arrive.
export function pickNextLetter(shownLetter: string, target: string): string {
  const targetPosition = findDrumPosition(target)
  const flipsLeft = turnAround(targetPosition - findDrumPosition(shownLetter))

  if (flipsLeft <= 1) {
    return target
  }

  const nextFlipsLeft = Math.min(flipsLeft, MOST_FLIPS) - 1
  const nextPosition = turnAround(targetPosition - nextFlipsLeft)

  return DRUM[nextPosition] ?? target
}

export function fillCells({ text, cells, align }: CellText): string[] {
  const capitals = text.normalize('NFC').toUpperCase()
  const letters = Array.from(capitals).slice(0, cells)
  const blanks = Array<string>(cells - letters.length).fill(BLANK)

  if (align == 'end') {
    return [...blanks, ...letters]
  }

  return [...letters, ...blanks]
}

export function readsRightToLeft(text: string): boolean {
  return Array.from(text).some(function isRightToLeftLetter(letter) {
    return (
      letter >= FIRST_RIGHT_TO_LEFT_LETTER &&
      letter <= LAST_RIGHT_TO_LEFT_LETTER
    )
  })
}

// A time on a Hebrew board still reads from left to right, so its first cell
// lies at the far side of the column.
export function pickCellAlign({
  align,
  isTextRightToLeft,
  isBoardRightToLeft,
}: TextPlace): CellAlign {
  if (isTextRightToLeft == isBoardRightToLeft) {
    return align
  }

  if (align == 'start') {
    return 'end'
  }

  return 'start'
}

// An accented letter sits beside its plain one, and an unknown one at the blank.
function findDrumPosition(letter: string): number {
  const plainLetter = letter.normalize('NFD').charAt(0)

  return Math.max(DRUM.indexOf(plainLetter), 0)
}

function turnAround(position: number): number {
  return (position + DRUM.length) % DRUM.length
}
